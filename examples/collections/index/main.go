package main

import (
	"encoding/json"
	"errors"
	"fmt"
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
	dir, err := os.MkdirTemp("", "treedb-index-")
	check(err)
	defer os.RemoveAll(dir)

	store, err := db.Open(db.Options{Dir: dir, CommandWAL: true})
	check(err)
	defer func() { check(store.Close()) }()

	manager := c.NewCollectionManager(store)
	_, err = manager.CreateCollection(&c.CollectionMeta{
		Name: "customers",
		Indexes: []c.IndexDefinition{{
			Name: "email", Field: "email",
			ValueType: c.IndexValueString, Unique: true,
		}},
	})
	check(err)
	customers, err := manager.OpenCollection("customers")
	check(err)

	_, err = customers.InsertBatch(
		[][]byte{[]byte("u1"), []byte("u2")},
		[][]byte{
			[]byte(`{"name":"Ada","email":"ada@example.com"}`),
			[]byte(`{"name":"Grace","email":"grace@example.com"}`),
		},
	)
	check(err)

	email := "ada@example.com"
	ids, err := customers.FindByIndex("email", email)
	check(err)
	if len(ids) == 0 {
		fmt.Println("No customer found")
		return
	}
	doc, err := customers.Get(ids[0])
	check(err)
	var profile struct{ Name string }
	check(json.Unmarshal(doc, &profile))
	fmt.Printf("Found %s (ID %s)\n", profile.Name, ids[0])

	// A different ID still cannot reuse Ada's email.
	_, err = customers.Insert([]byte("u3"), []byte(`{"email":"ada@example.com"}`))
	if errors.Is(err, c.ErrUniqueIndexConflict) {
		fmt.Println("Duplicate email rejected")
		return
	}
	check(err)
	panic("expected a unique index conflict")
}
