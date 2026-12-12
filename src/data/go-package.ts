// Keep the install command, imports and API links on the same published release.
export const goVersion = "v0.6.1";
export const goModule = "github.com/snissn/gomap";
export const goPackage = goModule + "/TreeDB";
export const goReference = `https://pkg.go.dev/${goModule}@${goVersion}/TreeDB`;

export const goExamples = {
  key: {
    imports: [goPackage],
    links: [["Open", "#Open"], ["SetSync", "#DB.SetSync"], ["Get", "#DB.Get"]],
  },
  range: {
    imports: [goPackage],
    links: [["Open", "#Open"], ["Iterator", "#DB.Iterator"]],
  },
  index: {
    imports: [goPackage + "/db", goPackage + "/collections"],
    links: [["IndexDefinition", "/collections#IndexDefinition"], ["FindByIndex", "/collections#Collection.FindByIndex"]],
  },
  events: {
    imports: [goPackage + "/db", goPackage + "/collections"],
    links: [["db.Open", "/db#Open"], ["ColumnStoreConfig", "/collections#ColumnStoreConfig"]],
  },
};

export const goApi = (example: keyof typeof goExamples) => goExamples[example].links.map(([name, path]) => ({
  name, href: goReference + path,
}));
