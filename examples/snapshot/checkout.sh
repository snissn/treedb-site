#!/bin/sh
# Fetch the tested Go module without the two large documentation trees.
set -eu
mkdir gomap
cd gomap
git init -q
git remote add origin https://github.com/snissn/gomap.git
git sparse-checkout set --no-cone '/*' '!/docs/' '!/TreeDB/docs/'
git fetch --depth=1 --filter=blob:none origin 7ff64ec04d88b8b98fff139831c12a6267900801
git checkout -q --detach FETCH_HEAD
