#!/bin/sh
# Fetch the tested TreeDB v0.1.1 Go module source.
set -eu
mkdir treedb
cd treedb
git init -q
git remote add origin https://github.com/tree-db/treedb.git
git fetch --depth=1 --filter=blob:none origin f7772ee3c129e240c77c9b823b5bae6045ca6ceb
git checkout -q --detach FETCH_HEAD
