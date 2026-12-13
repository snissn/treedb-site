#!/bin/sh
# Fetch the tested TreeDB v0.1.0 Go module source.
set -eu
mkdir treedb
cd treedb
git init -q
git remote add origin https://github.com/tree-db/treedb.git
git fetch --depth=1 --filter=blob:none origin fe99c08e14bfdbfd0288ca47fa38dd5ed6eae0b6
git checkout -q --detach FETCH_HEAD
