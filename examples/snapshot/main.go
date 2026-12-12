// Publish a snapshot, mirror it twice and serve the copy on localhost.
// Read one key twice with a fresh reader and a shared disk cache.
package main

import (
	"bytes"
	"context"
	"fmt"
	"log"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"

	treedb "github.com/snissn/gomap/TreeDB"
	"github.com/snissn/gomap/TreeDB/objstore"
)

func main() {
	if err := demo(); err != nil {
		log.Fatal(err)
	}
}

func demo() error {
	root, err := os.MkdirTemp("", "treedb-snapshot-")
	if err != nil {
		return err
	}
	defer os.RemoveAll(root)

	key := []byte("city:hnl")
	value := []byte(`{"city":"Honolulu","island":"Oahu","airport":"HNL","timezone":"Pacific/Honolulu"}`)
	ctx := context.Background()
	source, err := objstore.NewFSBackend(filepath.Join(root, "published"))
	if err != nil {
		return err
	}
	if err := publish(ctx, filepath.Join(root, "source"), source, key, value); err != nil {
		return err
	}

	// An empty destination needs all objects. The second pass can reuse them.
	bucket := filepath.Join(root, "mirror")
	store, err := objstore.NewFSBackend(bucket)
	if err != nil {
		return err
	}
	for _, pass := range []string{"first", "repeat"} {
		_, stats, err := objstore.MirrorSnapshot(ctx, source, store, "cities",
			objstore.MirrorOptions{VerifyDestination: true})
		if err != nil {
			return err
		}
		fmt.Printf("%s mirror: %d copied, %d skipped\n", pass, stats.ObjectsCopied, stats.ObjectsSkipped)
	}

	// Serve only the copy. The reader never sees the original snapshot.
	files := http.FileServer(http.Dir(bucket))
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		// FileServer handles Range. Send the same ETag the publisher recorded.
		meta, err := store.Stat(r.Context(), strings.TrimPrefix(r.URL.Path, "/"))
		if err != nil {
			http.NotFound(w, r)
			return
		}
		w.Header().Set("ETag", meta.ETag)
		files.ServeHTTP(w, r)
	}))
	defer server.Close()
	remote := objstore.NewHTTPBackend(server.URL, server.Client(), nil)
	cache, err := objstore.NewDiskRangeBlockCache(filepath.Join(root, "cache"))
	if err != nil {
		return err
	}
	for _, pass := range []string{"cold", "reopen"} {
		reader, err := objstore.OpenRemoteSnapshot(ctx, filepath.Join(root, "index"),
			remote, "cities", objstore.OpenOptions{DiskCache: cache})
		if err != nil {
			return err
		}
		got, readErr := reader.DB.Get(key)
		stats := reader.Stats()
		closeErr := reader.Close()
		if readErr != nil {
			return readErr
		}
		if closeErr != nil {
			return closeErr
		}
		if !bytes.Equal(got, value) {
			return fmt.Errorf("%s: unexpected value for %s", pass, key)
		}
		fmt.Printf("%s: %s\n", pass, got)
		fmt.Printf("range requests: %d, disk hits: %d\n", stats.RangeCalls, stats.DiskHits)
	}
	return nil
}

func publish(ctx context.Context, dir string, store objstore.Backend, key, value []byte) error {
	opts := treedb.OptionsFor(treedb.ProfileDurable, dir)
	// Put this small record in the value log so a lookup reads a remote segment.
	opts.ValueLog.PointerThreshold = 64
	db, err := treedb.Open(opts)
	if err != nil {
		return err
	}
	if err := db.SetSync(key, value); err != nil {
		db.Close()
		return err
	}
	// Publish with no concurrent writers. The reader never opens this directory.
	_, err = objstore.PublishSnapshot(ctx, db, dir, store, "cities", objstore.PublishOptions{})
	closeErr := db.Close()
	if err != nil {
		return err
	}
	return closeErr
}
