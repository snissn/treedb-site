# TreeDB in a browser

The [experimental Go example](https://github.com/snissn/gomap/tree/fc572a5d1c70a4bb8856bf6f3ec44af48ffc3301/examples/treedb_browser) runs TreeDB in a dedicated Web Worker. The worker owns an exclusive Web Lock on a named store. The filesystem bridge writes the database files to the origin private file system (OPFS). Only the runtime files come from the server. Use disposable values. Eviction, private browsing, storage policy and quota limits can make a store unavailable.

This build uses the example from gomap [#6135](https://github.com/snissn/gomap/pull/6135). The Go tutorials use a separate published release. Frontier Math Atlas uses a different, read-only Wasm reader for remote object storage.

## Verify or rebuild

The normal site build copies the pinned [runtime and notices](../../public/demo/fc572a5/) as static assets. It requires no Go toolchain. The test suite verifies file hashes, inflates the Wasm and checks the engine in a fresh Chromium profile.

For a rebuild, use a trusted gomap checkout and Linux with Go 1.26.11, GNU gzip 1.14, Git, tar, patch and sha256sum. Run these commands from the site root on the build host.

```sh
revision=fc572a5d1c70a4bb8856bf6f3ec44af48ffc3301
work=$(mktemp -d)
git -C ../gomap archive --format=tar.gz -o "$work/source.tgz" "$revision" \
  go.mod go.sum LICENSE examples/treedb_browser third_party TreeDB internal kvstore \
  ':(exclude)TreeDB/docs' ':(exclude)TreeDB/testdata' \
  ':(exclude)TreeDB/**/testdata' ':(exclude)**/*_test.go'
bash examples/browser/build.sh "$work/source.tgz" "$work/out"
diff -qr public/demo/fc572a5 "$work/out"
```

The script checks the archive revision, compiles with `GOOS=js GOARCH=wasm`, includes the toolchain’s matching `wasm_exec.js` and gathers the licenses of the linked modules. The uncompressed Wasm has SHA-256 `1d2bb80b328f32694c64d3c1de855665b4ff2c4a33e2784f8ae5627ac36290d1`. The compressed asset is 8,745,080 bytes. The only change to the upstream worker streams the gzip file through `DecompressionStream` before Wasm compilation. Serve the file as a gzip archive, with no extra `Content-Encoding` header for the archive itself.

Use HTTPS or loopback. Run `npm test` and `npm run test:browser` from the site root. To upgrade, use a new versioned directory and review the source, bridge, worker patch, licenses, hashes, and browser storage compatibility together. Keep older URLs working for pages already open.
