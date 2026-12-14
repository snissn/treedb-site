// Keep the install command, imports and API links on the same published release.
export const goVersion = "v0.1.1";
export const goModule = "treedb.dev";
export const goPackage = goModule;
export const goReference = `https://pkg.go.dev/${goModule}@${goVersion}`;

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
    imports: [goPackage + "/engine/db", goPackage + "/collections"],
    links: [["IndexDefinition", "/collections#IndexDefinition"], ["FindByIndex", "/collections#Collection.FindByIndex"]],
  },
  events: {
    imports: [goPackage + "/engine/db", goPackage + "/collections"],
    links: [["db.Open", "/engine/db#Open"], ["ColumnStoreConfig", "/collections#ColumnStoreConfig"]],
  },
};

export const goPkgUrl = (subpath: string) => {
  if (!subpath || subpath.startsWith("#")) return goReference + subpath;
  const hashIdx = subpath.indexOf("#");
  if (hashIdx >= 0) {
    return `https://pkg.go.dev/${goModule}${subpath.slice(0, hashIdx)}@${goVersion}${subpath.slice(hashIdx)}`;
  }
  return `https://pkg.go.dev/${goModule}${subpath}@${goVersion}`;
};

export const goApi = (example: keyof typeof goExamples) => goExamples[example].links.map(([name, path]) => ({
  name, href: goPkgUrl(path),
}));
