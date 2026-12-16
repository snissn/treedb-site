// Single source of truth for TreeDB formal verification & crash durability facts.
// Shared by src/pages/verification.astro, src/content/verification-tables.ts,
// scripts/markdown.mjs, scripts/reader-guides.mjs, and test/verification.test.mjs.

export const verificationLinks = {
  docs: "https://github.com/tree-db/treedb/blob/main/docs/verification.md",
  proofsReadme: "https://github.com/tree-db/treedb/blob/main/internal/proofs/README.md",
  powerlossReadme: "https://github.com/tree-db/treedb/blob/main/internal/powerlossoracle/README.md",
  ci: "https://github.com/tree-db/treedb/actions/workflows/ci.yml",
  nightly: "https://github.com/tree-db/treedb/actions/workflows/formal-and-durability-nightly.yml",
  leanModules: "https://github.com/tree-db/treedb/tree/main/internal/proofs/TreedbProofs",
};

export const verificationMeta = {
  toolchain: "leanprover/lean4:v4.22.0-rc2",
  exportedTheorems: 61,
  elaboratedConstants: "1,308",
  protocolModules: 6,
  goPackages: 7,
  deepInputs: "~72k+",
  goldenVectorMaxSize: "<= 64 KiB",
  mandatoryMutants: 13,
  companionMutants: 4,
  metaControls: 3,
  powerLossWitnesses: 29,
  bugsFound: 5,
  axioms: "propext, Classical.choice, Quot.sound",
};

/** @type {readonly (readonly [string, string, string])[]} */
export const headlineMetrics = [
  ["61", "Exported Lean 4 theorems · 0 sorry", "#lean-proofs"],
  ["6 / 7", "Domains & Go packages via live oracle", "#differential"],
  ["13 + 4", "Adversarial mutants killed (-race)", "#mutation"],
  ["29 / 29", "Continuous modeled crash witnesses", "#power-loss"],
  ["5", "Genuine bugs found and fixed", "#bugs-found"],
];

/** @type {readonly (readonly [string, string, string])[]} */
export const compactMetrics = [
  ["61", "Lean 4 theorems · 0 sorry", "/verification#lean-proofs"],
  ["13 + 4", "Adversarial mutants killed", "/verification#mutation"],
  ["29 / 29", "Modeled crash witnesses", "/verification#power-loss"],
  ["5", "Real bugs caught and fixed", "/verification#bugs-found"],
];

export const verificationWalkthrough = [
  {
    label: "1. Prove",
    code: "61 theorems · leanprover/lean4:v4.22.0-rc2",
    detail: "Pure Lean 4 core (zero Mathlib, zero Go build/runtime dependency), 1,308 elaborated theorem constants, 0 sorry, 0 admit, 0 custom axioms.",
  },
  {
    label: "2. Cross-check",
    code: "treedb-lean-oracle (NDJSON)",
    detail: "Persistent oracle verified side-by-side against production Go across 6 domains / 7 Go packages on every PR (-race) and ~72k+ deep inputs nightly.",
  },
  {
    label: "3. Mutate",
    code: "13 mandatory + 4 companion mutants",
    detail: "Injected defect classes are deterministically killed against the oracle, guarded by 3 anti-tautology meta-controls under -race.",
  },
  {
    label: "4. Crash-cut",
    code: "29 continuous crash witnesses",
    detail: "Modeled durabilitycut power-loss scenarios cross-checked against live Lean CrashProtocol (0 skips, zero release-tarball ceremony).",
  },
];

export const leanModules = [
  {
    domain: "Capsule & StoreID",
    module: "CapsuleStoreID",
    theorems: 11,
    scope: "V6 primary capsule A/B selection, durable root cleanup refusal, and StoreID WAL replay admission.",
    goPackages: "internal/rootpublication, engine/db, readonly",
    href: "https://github.com/tree-db/treedb/blob/main/internal/proofs/TreedbProofs/CapsuleStoreID.lean",
  },
  {
    domain: "Command WAL V2",
    module: "CommandWAL",
    theorems: 14,
    scope: "Multi-lane recovery ordering, durable horizon, torn-tail truncation, missing-RID and duplicate/gap rejection.",
    goPackages: "engine/db",
    href: "https://github.com/tree-db/treedb/blob/main/internal/proofs/TreedbProofs/CommandWAL.lean",
  },
  {
    domain: "COW Accepted-Prefix",
    module: "COWFrontiers",
    theorems: 10,
    scope: "Frontier hierarchy (S <= W <= C <= V), active-cut handoff, poisoning, and prefix retirement safety.",
    goPackages: "internal/rootpublication",
    href: "https://github.com/tree-db/treedb/blob/main/internal/proofs/TreedbProofs/COWFrontiers.lean",
  },
  {
    domain: "GF(2) CRC-32",
    module: "CRC",
    theorems: 12,
    scope: "IEEE 802.3 CRC-32 zero-gap shifting, header-field cancellation, basis squaring, and combine algebra.",
    goPackages: "internal/crc, engine/page",
    href: "https://github.com/tree-db/treedb/blob/main/internal/proofs/TreedbProofs/CRC.lean",
  },
  {
    domain: "Swizzle & Snapshot Retention",
    module: "Contracts",
    theorems: 9,
    scope: "Dependency fencing, 2-way swizzle route-cache invalidation/epoch guard, and snapshot freelist retention.",
    goPackages: "internal/pager, internal/tree, internal/freelist, engine/db",
    href: "https://github.com/tree-db/treedb/blob/main/internal/proofs/TreedbProofs/Contracts.lean",
  },
  {
    domain: "Crash-Recovery Protocol",
    module: "CrashProtocol",
    theorems: 5,
    scope: "Abstract DiskState, modeled crash cuts, Scenario.Validate parity, and observed power-loss witness checks.",
    goPackages: "internal/durabilitycut, internal/powerlossoracle, internal/powerlossreopen",
    href: "https://github.com/tree-db/treedb/blob/main/internal/proofs/TreedbProofs/CrashProtocol.lean",
  },
];

export const bugsCaught = [
  {
    file: "engine/db/command_wal_v2_recovery.go",
    pr: "PR #300",
    href: "https://github.com/tree-db/treedb/pull/300",
    summary: "uint64 expected sequence wraparound at math.MaxUint64.",
  },
  {
    file: "internal/rootpublication/accepted_prefix.go",
    pr: "PR #301",
    href: "https://github.com/tree-db/treedb/pull/301",
    summary: "Owner-bound zero-nonce / inactive AcceptedCut matched inactive activeCut == 0 and could trigger spurious drainSealedAccepted().",
  },
  {
    file: "internal/rootpublication/accepted_prefix.go",
    pr: "PR #301",
    href: "https://github.com/tree-db/treedb/pull/301",
    summary: "AcceptedCut.Range skipped active-cut validation when cut.start >= cut.count, accepting abandoned empty cuts.",
  },
  {
    file: "internal/rootpublication/accepted_prefix.go",
    pr: "PR #301",
    href: "https://github.com/tree-db/treedb/pull/301",
    summary: "AcceptedTicket.BeginInstall wrapped V + 1 / C + 1 at math.MaxUint64.",
  },
  {
    file: "internal/powerlossoracle/scenario.go",
    pr: "PR #313",
    href: "https://github.com/tree-db/treedb/pull/313",
    summary: "Unstable sort.Slice could reverse equal-LSN command WAL frames (fixed with sort.SliceStable).",
  },
];

export const trustBoundary = [
  {
    tier: "Formally proved in Lean 4",
    status: "Machine-checked",
    detail: "Protocol and algebraic invariants of the 6 abstract models (61 exported theorems, 1,308 elaborated theorem constants, 0 sorry, 0 admit, 0 custom axioms — propext, Classical.choice, Quot.sound only).",
  },
  {
    tier: "Continuously verified against production Go",
    status: "PR CI + Nightly",
    detail: "Live differential testing via treedb-lean-oracle across 6 domains / 7 Go packages (-race, TREEDB_REQUIRE_LEAN_ORACLE=1 on PRs; ~72k+ deep inputs nightly under TREEDB_LEAN_DEEP=1), AST symbol-contract drift guards (TestProofContracts), committed golden vectors (<= 64 KiB each) for zero-Lean fallback, 13 mandatory (+ 4 companion) adversarial mutants killed + 3 meta-controls (-race), 29 continuous modeled durabilitycut filesystem/crash-cut witnesses (0 skips), plus nightly internal/storagefuzz, FuzzStorageKV (45s), and FuzzStorageCollections (30s).",
  },
  {
    tier: "Explicitly outside the formal model (TCB)",
    status: "Not formally proved",
    detail: "Go compiler and runtime, OS/kernel/VFS/page-cache fsync semantics, SSD/NVMe firmware and physical power-loss capacitors (modeled crash cuts are NOT bare-metal AC power pulls or dm-flakey block-layer fault injection), and no machine-checked Level-5 Go-to-Lean compiler refinement proof.",
  },
];

export const reproduceCommands = {
  leanVerify: "./internal/proofs/verify.sh",
  liveDiff: [
    'export TREEDB_LEAN_ORACLE="$PWD/internal/proofs/.lake/build/bin/treedb-lean-oracle"',
    "export TREEDB_REQUIRE_LEAN_ORACLE=1",
    "go test -trimpath -race -count=1 ./internal/proofs/... ./internal/rootpublication",
    "go test -trimpath -race -count=1 ./engine/db -run '^Test(ClassifyCommandWALV2|StoreIDAndCapsuleLean|SnapshotPinsLean)'",
    "go test -trimpath -race -count=1 ./internal/pager ./internal/tree -run '^TestSwizzleLean'",
    "go test -trimpath -race -count=1 ./internal/freelist -run '^TestSnapshotRetentionLean'",
  ].join("\n"),
  powerLoss: [
    'PL_EVIDENCE="$(mktemp -d)"',
    'CGO_ENABLED=0 go run -trimpath ./internal/cmd/power_loss_certify -continuous -subset all -keep-evidence -out "$PL_EVIDENCE"',
    'TREEDB_POWERLOSS_EVIDENCE_ROOT="$PL_EVIDENCE" go test -trimpath -race -count=1 ./internal/powerlossoracle -run \'^Test(LeanCrashOracle|PowerLossContinuousWitnessesMatchLean)\'',
  ].join("\n"),
  zeroLean: [
    "unset TREEDB_REQUIRE_LEAN_ORACLE",
    "TREEDB_LEAN_ORACLE=/nonexistent/path CGO_ENABLED=0 go test -trimpath -short -count=1 ./internal/proofs/... ./internal/rootpublication ./internal/powerlossoracle",
  ].join("\n"),
};
