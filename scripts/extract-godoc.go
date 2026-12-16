//go:build ignore

// extract-godoc extracts structured Go API documentation (package docs,
// exported constants, variables, functions, types, methods, and runnable
// Example* tests) from a local tree-db/treedb checkout into JSON for
// treedb-site's native /docs/pkg reference pages.
//
// Usage:
//
//	go run scripts/extract-godoc.go -repo /path/to/treedb -version v0.1.9 -out src/data/treedb-api.json
package main

import (
	"bytes"
	"encoding/json"
	"flag"
	"fmt"
	"go/ast"
	"go/doc"
	"go/parser"
	"go/printer"
	"go/token"
	"os"
	"path/filepath"
	"sort"
	"strings"
)

type pkgSpec struct {
	RelDir string
	Slug   string
	Group  string
}

var publicPackages = []pkgSpec{
	{RelDir: ".", Slug: "treedb", Group: "Core"},
	{RelDir: "engine/kv", Slug: "engine/kv", Group: "Core"},
	{RelDir: "engine/db", Slug: "engine/db", Group: "Core"},
	{RelDir: "engine/caching", Slug: "engine/caching", Group: "Core"},
	{RelDir: "engine/mvcc", Slug: "engine/mvcc", Group: "Core"},
	{RelDir: "engine/batch", Slug: "engine/batch", Group: "Core"},
	{RelDir: "engine/iterator", Slug: "engine/iterator", Group: "Core"},
	{RelDir: "engine/page", Slug: "engine/page", Group: "Core"},
	{RelDir: "collections", Slug: "collections", Group: "Collections & Search"},
	{RelDir: "collections/vectorpartition", Slug: "collections/vectorpartition", Group: "Collections & Search"},
	{RelDir: "collections/embedding", Slug: "collections/embedding", Group: "Collections & Search"},
	{RelDir: "collections/chunking", Slug: "collections/chunking", Group: "Collections & Search"},
	{RelDir: "sql", Slug: "sql", Group: "SQL & Query"},
	{RelDir: "query", Slug: "query", Group: "SQL & Query"},
	{RelDir: "objstore", Slug: "objstore", Group: "Storage & Replication"},
	{RelDir: "replication", Slug: "replication", Group: "Storage & Replication"},
	{RelDir: "readonly", Slug: "readonly", Group: "Storage & Replication"},
	{RelDir: "protocol/pgwire", Slug: "protocol/pgwire", Group: "Protocols"},
	{RelDir: "protocol/nativewire", Slug: "protocol/nativewire", Group: "Protocols"},
	{RelDir: "protocol/mongo_gateway", Slug: "protocol/mongo_gateway", Group: "Protocols"},
	{RelDir: "protocol/documentservice", Slug: "protocol/documentservice", Group: "Protocols"},
}

type ExampleDoc struct {
	Name   string `json:"name"`
	Suffix string `json:"suffix,omitempty"`
	Doc    string `json:"doc,omitempty"`
	Code   string `json:"code"`
	Output string `json:"output,omitempty"`
}

type ValueDoc struct {
	Names []string `json:"names"`
	Decl  string   `json:"decl"`
	Doc   string   `json:"doc,omitempty"`
	File  string   `json:"file"`
	Line  int      `json:"line"`
}

type FuncDoc struct {
	Name     string       `json:"name"`
	Recv     string       `json:"recv,omitempty"`
	Decl     string       `json:"decl"`
	Doc      string       `json:"doc,omitempty"`
	File     string       `json:"file"`
	Line     int          `json:"line"`
	Examples []ExampleDoc `json:"examples,omitempty"`
}

type TypeDoc struct {
	Name     string       `json:"name"`
	Decl     string       `json:"decl"`
	Doc      string       `json:"doc,omitempty"`
	File     string       `json:"file"`
	Line     int          `json:"line"`
	Consts   []ValueDoc   `json:"consts,omitempty"`
	Vars     []ValueDoc   `json:"vars,omitempty"`
	Funcs    []FuncDoc    `json:"funcs,omitempty"`
	Methods  []FuncDoc    `json:"methods,omitempty"`
	Examples []ExampleDoc `json:"examples,omitempty"`
}

type PackageDoc struct {
	ImportPath  string       `json:"importPath"`
	Slug        string       `json:"slug"`
	Group       string       `json:"group"`
	Name        string       `json:"name"`
	Synopsis    string       `json:"synopsis"`
	Doc         string       `json:"doc"`
	PkgGoDevURL string       `json:"pkgGoDevUrl"`
	GithubURL   string       `json:"githubUrl"`
	Consts      []ValueDoc   `json:"consts,omitempty"`
	Vars        []ValueDoc   `json:"vars,omitempty"`
	Funcs       []FuncDoc    `json:"funcs,omitempty"`
	Types       []TypeDoc    `json:"types,omitempty"`
	Examples    []ExampleDoc `json:"examples,omitempty"`
}

type Output struct {
	Module     string       `json:"module"`
	Version    string       `json:"version"`
	Commit     string       `json:"commit"`
	GithubRepo string       `json:"githubRepo"`
	Packages   []PackageDoc `json:"packages"`
}

func formatNode(fset *token.FileSet, node any) string {
	var buf bytes.Buffer
	cfg := printer.Config{Mode: printer.UseSpaces | printer.TabIndent, Tabwidth: 4}
	if err := cfg.Fprint(&buf, fset, node); err != nil {
		return ""
	}
	return strings.TrimSpace(buf.String())
}

func formatFuncDecl(fset *token.FileSet, decl *ast.FuncDecl) string {
	cp := *decl
	cp.Body = nil
	cp.Doc = nil
	return formatNode(fset, &cp)
}

func formatGenDecl(fset *token.FileSet, decl *ast.GenDecl) string {
	cp := *decl
	cp.Doc = nil
	return formatNode(fset, &cp)
}

func fileLine(fset *token.FileSet, repoRoot string, pos token.Pos) (string, int) {
	p := fset.Position(pos)
	rel, err := filepath.Rel(repoRoot, p.Filename)
	if err != nil {
		rel = filepath.Base(p.Filename)
	}
	return filepath.ToSlash(rel), p.Line
}

func convertExamples(fset *token.FileSet, exs []*doc.Example) []ExampleDoc {
	if len(exs) == 0 {
		return nil
	}
	out := make([]ExampleDoc, 0, len(exs))
	for _, ex := range exs {
		var code string
		if ex.Play != nil {
			code = formatNode(fset, ex.Play)
		} else if ex.Code != nil {
			code = formatNode(fset, ex.Code)
		}
		out = append(out, ExampleDoc{
			Name:   ex.Name,
			Suffix: ex.Suffix,
			Doc:    strings.TrimSpace(ex.Doc),
			Code:   code,
			Output: strings.TrimSpace(ex.Output),
		})
	}
	return out
}

func convertValues(fset *token.FileSet, repoRoot string, vals []*doc.Value) []ValueDoc {
	if len(vals) == 0 {
		return nil
	}
	out := make([]ValueDoc, 0, len(vals))
	for _, v := range vals {
		file, line := fileLine(fset, repoRoot, v.Decl.Pos())
		out = append(out, ValueDoc{
			Names: v.Names,
			Decl:  formatGenDecl(fset, v.Decl),
			Doc:   strings.TrimSpace(v.Doc),
			File:  file,
			Line:  line,
		})
	}
	return out
}

func convertFuncs(fset *token.FileSet, repoRoot string, fns []*doc.Func) []FuncDoc {
	if len(fns) == 0 {
		return nil
	}
	out := make([]FuncDoc, 0, len(fns))
	for _, fn := range fns {
		file, line := fileLine(fset, repoRoot, fn.Decl.Pos())
		out = append(out, FuncDoc{
			Name:     fn.Name,
			Recv:     fn.Recv,
			Decl:     formatFuncDecl(fset, fn.Decl),
			Doc:      strings.TrimSpace(fn.Doc),
			File:     file,
			Line:     line,
			Examples: convertExamples(fset, fn.Examples),
		})
	}
	return out
}

func extractPackage(repoRoot, module, version, ghRepo string, spec pkgSpec) (*PackageDoc, error) {
	dir := filepath.Join(repoRoot, filepath.FromSlash(spec.RelDir))
	entries, err := os.ReadDir(dir)
	if err != nil {
		return nil, fmt.Errorf("readdir %s: %w", dir, err)
	}
	fset := token.NewFileSet()
	var files []*ast.File
	for _, e := range entries {
		if e.IsDir() || !strings.HasSuffix(e.Name(), ".go") {
			continue
		}
		full := filepath.Join(dir, e.Name())
		f, err := parser.ParseFile(fset, full, nil, parser.ParseComments)
		if err != nil {
			continue
		}
		files = append(files, f)
	}
	if len(files) == 0 {
		return nil, fmt.Errorf("no go files in %s", dir)
	}

	importPath := module
	if spec.RelDir != "." {
		importPath = module + "/" + spec.RelDir
	}

	// Filter files to main package + matching _test package so NewFromFiles doesn't choke on mixed packages.
	pkgCounts := map[string]int{}
	for _, f := range files {
		if !strings.HasSuffix(f.Name.Name, "_test") && f.Name.Name != "main" {
			pkgCounts[f.Name.Name]++
		}
	}
	var mainPkg string
	best := 0
	for name, n := range pkgCounts {
		if n > best || (n == best && name < mainPkg) {
			mainPkg = name
			best = n
		}
	}
	if mainPkg == "" {
		mainPkg = files[0].Name.Name
	}

	var filtered []*ast.File
	for _, f := range files {
		if f.Name.Name == mainPkg || f.Name.Name == mainPkg+"_test" {
			filtered = append(filtered, f)
		}
	}

	p, err := doc.NewFromFiles(fset, filtered, importPath)
	if err != nil {
		return nil, fmt.Errorf("doc.NewFromFiles(%s): %w", importPath, err)
	}

	pkgGoDev := fmt.Sprintf("https://pkg.go.dev/%s@%s", importPath, version)
	ghURL := ghRepo
	if spec.RelDir != "." {
		ghURL = ghRepo + "/tree/main/" + spec.RelDir
	}

	types := make([]TypeDoc, 0, len(p.Types))
	for _, t := range p.Types {
		file, line := fileLine(fset, repoRoot, t.Decl.Pos())
		types = append(types, TypeDoc{
			Name:     t.Name,
			Decl:     formatGenDecl(fset, t.Decl),
			Doc:      strings.TrimSpace(t.Doc),
			File:     file,
			Line:     line,
			Consts:   convertValues(fset, repoRoot, t.Consts),
			Vars:     convertValues(fset, repoRoot, t.Vars),
			Funcs:    convertFuncs(fset, repoRoot, t.Funcs),
			Methods:  convertFuncs(fset, repoRoot, t.Methods),
			Examples: convertExamples(fset, t.Examples),
		})
	}
	sort.Slice(types, func(i, j int) bool { return types[i].Name < types[j].Name })

	return &PackageDoc{
		ImportPath:  importPath,
		Slug:        spec.Slug,
		Group:       spec.Group,
		Name:        p.Name,
		Synopsis:    strings.TrimSpace(p.Synopsis(p.Doc)),
		Doc:         strings.TrimSpace(p.Doc),
		PkgGoDevURL: pkgGoDev,
		GithubURL:   ghURL,
		Consts:      convertValues(fset, repoRoot, p.Consts),
		Vars:        convertValues(fset, repoRoot, p.Vars),
		Funcs:       convertFuncs(fset, repoRoot, p.Funcs),
		Types:       types,
		Examples:    convertExamples(fset, p.Examples),
	}, nil
}

func main() {
	repo := flag.String("repo", "", "path to tree-db/treedb checkout")
	version := flag.String("version", "v0.1.9", "published Go module version")
	commit := flag.String("commit", "main", "git commit SHA")
	outPath := flag.String("out", "src/data/treedb-api.json", "output JSON path")
	flag.Parse()

	if *repo == "" {
		fmt.Fprintln(os.Stderr, "error: -repo is required")
		os.Exit(2)
	}
	absRepo, err := filepath.Abs(*repo)
	if err != nil {
		fmt.Fprintf(os.Stderr, "abs repo: %v\n", err)
		os.Exit(1)
	}

	const module = "treedb.dev"
	const ghRepo = "https://github.com/tree-db/treedb"

	res := Output{
		Module:     module,
		Version:    *version,
		Commit:     *commit,
		GithubRepo: ghRepo,
	}

	for _, spec := range publicPackages {
		pkgDoc, err := extractPackage(absRepo, module, *version, ghRepo, spec)
		if err != nil {
			fmt.Fprintf(os.Stderr, "error: extract %s: %v\n", spec.RelDir, err)
			os.Exit(1)
		}
		res.Packages = append(res.Packages, *pkgDoc)
	}

	data, err := json.MarshalIndent(res, "", "  ")
	if err != nil {
		fmt.Fprintf(os.Stderr, "marshal: %v\n", err)
		os.Exit(1)
	}
	data = append(data, '\n')
	if err := os.WriteFile(*outPath, data, 0o644); err != nil {
		fmt.Fprintf(os.Stderr, "write %s: %v\n", *outPath, err)
		os.Exit(1)
	}
	fmt.Printf("wrote %d packages (%d bytes) to %s\n", len(res.Packages), len(data), *outPath)
}
