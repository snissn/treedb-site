// Import the same Parquet file three ways in a temporary directory.
package main

import (
	"context"
	"database/sql"
	"fmt"
	"os"
	"path/filepath"

	"github.com/parquet-go/parquet-go"
	"github.com/snissn/gomap/TreeDB/collections"
	"github.com/snissn/gomap/TreeDB/db"
	tdsql "github.com/snissn/gomap/TreeDB/sql"
)

type entry struct {
	ID      string `parquet:"_id"`
	TS      int64  `parquet:"ts"`
	Service string `parquet:"service"`
	Body    string `parquet:"body"`
}

func check(err error) {
	if err != nil {
		panic(err)
	}
}

func importLogs(ctx context.Context, col *collections.Collection) (collections.IngestFilesResult, error) {
	return col.IngestFiles(ctx, []string{"data/*.parquet"}, collections.IngestFilesOptions{
		Format:         collections.IngestFilesFormatParquet,
		ParquetColumns: []string{"_id", "ts", "service", "body"},
	})
}

func main() {
	wd, err := os.Getwd()
	check(err)
	dir, err := os.MkdirTemp("", "treedb-parquet-")
	check(err)
	defer os.RemoveAll(dir)
	check(os.Chdir(dir))
	defer func() { check(os.Chdir(wd)) }()
	check(os.Mkdir("data", 0700))
	check(parquet.WriteFile("data/logs.parquet", []entry{
		{"a", 90, "api", "request received"},
		{"b", 120, "cart", "checkout timeout"},
		{"c", 140, "api", "cart updated"},
	}))
	store, err := db.Open(db.Options{Dir: "database", CommandWAL: true})
	check(err)
	defer func() { check(store.Close()) }()
	manager := collections.NewCollectionManager(store)
	defer func() { check(manager.Close()) }()

	// Allow SQL COPY to read from the demo's input folder only.
	root, err := filepath.Abs("data")
	check(err)
	conn := tdsql.NewConnector(manager,
		tdsql.WithAllowCopyFromFile(true),
		tdsql.WithCopyFromRoots([]string{root}),
	)
	defer func() { check(conn.Close()) }()
	database := sql.OpenDB(conn)
	defer func() { check(database.Close()) }()

	// Import all four fields.
	_, err = database.Exec(`CREATE TABLE logs (
    _id TEXT PRIMARY KEY,
    ts BIGINT NOT NULL,
    service TEXT NOT NULL,
    body TEXT NOT NULL
) ENGINE = row;`)
	check(err)
	_, err = database.Exec(`COPY logs FROM 'data/*.parquet' WITH (FORMAT parquet);`)
	check(err)
	var count int64
	check(database.QueryRow(`SELECT COUNT(*) FROM logs;`).Scan(&count))
	fmt.Println("SQL rows:", count)

	// Leave out the message body.
	_, err = database.Exec(`CREATE TABLE selected (
    _id TEXT PRIMARY KEY,
    ts BIGINT NOT NULL,
    service TEXT NOT NULL
) ENGINE = row;`)
	check(err)
	_, err = database.Exec(`COPY selected (_id, ts, service)
FROM 'data/*.parquet' WITH (FORMAT parquet);`)
	check(err)
	check(database.QueryRow(`SELECT COUNT(*) FROM selected;`).Scan(&count))
	fmt.Println("Selected rows:", count)

	// The Go collection API also supports column projection.
	_, err = manager.CreateCollection(&collections.CollectionMeta{Name: "events"})
	check(err)
	col, err := manager.OpenCollection("events")
	check(err)
	res, err := importLogs(context.Background(), col)
	check(err)
	fmt.Println("Collection rows:", res.RowsInserted)
}
