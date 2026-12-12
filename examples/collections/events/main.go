package main

import (
	"fmt"
	"maps"
	"os"

	c "github.com/snissn/gomap/TreeDB/collections"
	"github.com/snissn/gomap/TreeDB/db"
)

func check(err error) {
	if err != nil {
		panic(err)
	}
}

func main() {
	dir, err := os.MkdirTemp("", "treedb-events-")
	check(err)
	defer os.RemoveAll(dir)

	store, err := db.Open(db.Options{Dir: dir, CommandWAL: true})
	check(err)
	defer func() { check(store.Close()) }()

	// Keep the JSON and prepare one column when writing.
	columns := &c.ColumnStoreConfig{
		Enabled:         true,
		RetainedPayload: c.ColumnRetainedPayloadFull,
		Columns: []c.ColumnStoreColumn{{
			Name: "collection", Path: "data.commit.collection",
			ValueType: c.ColumnStoreValueString, Dictionary: true,
			Owner: c.TypedStorageOwnerColumnPart,
		}},
		AggregateMetadata: []c.ColumnAggregateMetadata{{
			Name: "counts", Kind: c.ColumnAggregateCount,
			GroupColumn: "collection",
		}},
	}
	manager := c.NewCollectionManager(store)
	_, err = manager.CreateCollection(&c.CollectionMeta{
		Name:    "events",
		Options: c.CollectionOptions{ColumnStore: columns},
	})
	check(err)
	events, err := manager.OpenCollection("events")
	check(err)

	_, err = events.InsertBatch(
		[][]byte{[]byte("a"), []byte("b"), []byte("c")},
		[][]byte{
			[]byte(`{"data":{"commit":{"collection":"post"}},"text":"Aloha"}`),
			[]byte(`{"data":{"commit":{"collection":"like"}},"ref":"a"}`),
			[]byte(`{"data":{"commit":{"collection":"post"}},"text":"Mahalo"}`),
		},
	)
	check(err)

	doc, err := events.Get([]byte("a"))
	check(err)
	fmt.Println(string(doc))

	query := c.ColumnPhysicalQueryRequest{
		Kind: c.ColumnPhysicalQueryGroupCount, GroupColumn: "collection",
	}
	scan, err := events.RunColumnPhysicalQuery(query)
	check(err)
	query.AggregateMetadataName = "counts"
	stored, err := events.RunColumnPhysicalQuery(query)
	check(err)

	tally := func(result c.ColumnPhysicalQueryResult) map[string]int {
		counts := make(map[string]int)
		for _, group := range result.Groups {
			counts[group.Key] = group.Count
		}
		return counts
	}
	counts := tally(scan)
	if !maps.Equal(counts, tally(stored)) {
		panic("counts disagree")
	}
	fmt.Println(counts)
	fmt.Println("Rows scanned:", scan.Diagnostics.RowsScanned)
	fmt.Println("With stored counts:", stored.Diagnostics.RowsScanned)
}
