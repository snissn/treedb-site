#!/usr/bin/env bash
set -euo pipefail
export LC_ALL=C GOOS=js GOARCH=wasm CGO_ENABLED=0 GOWORK=off
revision=fc572a5d1c70a4bb8856bf6f3ec44af48ffc3301
here=$(cd "$(dirname "$0")" && pwd)
file=${1:?Pass a trusted git archive of gomap (.tar.gz)}
dest=${2:?Pass a new output directory}
mkdir "$dest"
dest=$(cd "$dest" && pwd)
work=$(mktemp -d)
work=$(cd "$work" && pwd)
trap 'rm -rf "$work"' EXIT
gzip -dc "$file" > "$work/gomap.tar"
[[ $(git get-tar-commit-id < "$work/gomap.tar") == "$revision" ]] || {
    echo "Expected gomap revision $revision" >&2
    exit 1
}
cd "$work"
tar -xf gomap.tar
toolchain=$(go env GOVERSION)
[[ $toolchain == go1.26.11 ]] || { echo "Need Go 1.26.11" >&2; exit 1; }
goroot=$(go env GOROOT)
source_dir=./examples/treedb_browser
go build -mod=readonly -buildvcs=false -trimpath -ldflags='-s -w' -o "$work/treedb.wasm" "$source_dir"
gzip -n -9 -c "$work/treedb.wasm" > "$dest/treedb.wasm.gz"
cp "$goroot/lib/wasm/wasm_exec.js" "$source_dir/opfs.js" "$source_dir/worker.js" "$dest/"
go list -mod=readonly -deps -f '{{if and .Module (not .Module.Main)}}{{.Module.Path}}@{{.Module.Version}} {{.Module.Dir}} {{.Dir}}{{end}}' "$source_dir" | sort -u > "$work/packages"
{
    echo "TreeDB browser example · https://github.com/snissn/gomap/tree/$revision/examples/treedb_browser"
    echo
    cat LICENSE
    printf '\nGo and wasm_exec.js (%s)\n\n' "$toolchain"
    cat "$goroot/LICENSE"
    for dep in crypto net text; do
        printf '\ngolang.org/x/%s (%s)\n\n' "$dep" "$toolchain"
        cat "$goroot/src/vendor/golang.org/x/$dep/LICENSE"
    done
    while read -r module root dir; do
        for base in "$root" "$dir"; do
            for file in "$base"/LICENSE* "$base"/NOTICE*; do
                if [[ -f $file ]]; then
                    printf '%s%s\t%s\n' "$module" "${file#"$root"}" "$file"
                fi
            done
        done
    done < "$work/packages" | sort -u | while IFS=$'\t' read -r label path; do
        printf '\n%s\n\n' "$label"
        cat "$path"
    done
} > "$dest/NOTICES.txt"
# Keep the upstream bridge intact and change only the asset loader.
patch -s "$dest/worker.js" <<'PATCH'
@@ -16,7 +16,13 @@
     });
     importScripts("./wasm_exec.js");
     const go = new Go();
-    const {instance} = await WebAssembly.instantiateStreaming(fetch("./treedb.wasm"), go.importObject);
+    // The compressed artifact fits in one static asset. Decompress as we compile.
+    const response = await fetch("./treedb.wasm.gz");
+    if (!response.ok || !response.body) throw new Error("Could not download TreeDB");
+    const wasm = new Response(response.body.pipeThrough(new DecompressionStream("gzip")), {
+      headers: {"Content-Type": "application/wasm"},
+    });
+    const {instance} = await WebAssembly.instantiateStreaming(wasm, go.importObject);
     const exit = error => {
       terminalError = error;
       rejectStartup(error);
PATCH
sha256sum "$work/treedb.wasm"
cd "$dest"
sha256sum --check "$here/SHA256SUMS"
