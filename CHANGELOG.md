# Changelog

All notable changes to `handoff-css`. Dates are the release date; versions follow semver.

## Unreleased

### Changed

- A multi-mode collection that is neither a theme nor a layout width (`action`, `icon`) now publishes its default mode on `:root, [<attribute>="<default mode>"]`; before it was on `:root` alone, so an element declaring the default mode inside a scope that declared another mode inherited the outer mode's values. Every consumer's `tokens.generated.css` for such a collection changes on regeneration (one selector line per collection); the goldens under `fixtures/` were regenerated.
- `bindings` reads frame images from the brief. Each screenshot is in the brief `.md` as a `data:image/...;base64` image (the plugin and the link run both write it so) and named in the layer `.json` under `screenshots.exported` (a frame exported below 1x carries ` (exported at <scale>x — too large at 1x)` after the name, and is matched on that exact text); `bindings --out <dir>` now writes the image to `frames/` and links the row, from a `.json`/`.json.gz` with its `.md`/`.md.gz` beside it, or a zip holding both. Before, only image files inside a zip were read, which neither route produces, so every row said "no frame image in the input". Image files in a zip still work and are used first; a frame with no image still says so; `frames/` is still made only when an image is written. Without `--out` the row says the image is in the brief.
- `bindings` frame images: `--out` creates `frames/` only when an image was extracted; a node id in a file name matches only as a whole number group (`5527-5397`, not `15527-539712`); two zip entries with the same file name no longer overwrite each other (the second lands under its flattened path), and several candidate images narrow to the one beside the frame's own export, else none; a variable with no consumers and `--ds-export` no longer points at rows above.
- An unknown `source.kind` is now a schema error on the generate command and `conform --config`, and `sourceOf` throws on it; before, it reached the not-built gate and printed `(undefined)`. `conform --config` now validates the whole config against the schema, so a config fragment holding only `conform` is refused: spread your full config.
- `conform --bindings` literal check: `url(#fade)` is a reference and no longer reads as the hex `#fade` (`url()` is skipped like `var()`); a named colour (`red`, `white`, any CSS colour name) is a raw colour literal like a hex, so `color: white` where a token is bound is red `COMPONENT_TOKEN_DRIFT` and `linear-gradient(var(--bound), red)` adds `CODE_ONLY_TOKEN`. `transparent` and `currentcolor` stay neutral. A user can see this: a `conform --bindings` run that passed with a named colour in a bound property now reports it, and can exit 1.
- `conform --bindings` no longer skips a colour function whole because it holds a `var()`. It is skipped only when it reads a colour token (`rgb(from var(--c) r g b / 0.5)`); a colour function whose `var()`s are all non-colour tokens is a literal: `rgb(255 0 0 / var(--opacity-50))` is red `COMPONENT_TOKEN_DRIFT` and `rgb(from #f00 r g b / var(--opacity-50))` no longer hides its hex. Same result as before #101 for these values. `docs/POLICIES.md` says "colour token".
- HT-144: `conform --bindings` surfaces a raw colour literal that sits beside a token read in one value. `color: linear-gradient(var(--bound), #f00)` now reports `CODE_ONLY_TOKEN` (amber) for `#f00` alongside the `COMPONENT_TOKEN_MODIFIED` it already gave; before, the literal was dropped because a value with any `var()` was never checked for literals. A literal beside only non-colour tokens (`box-shadow: 0 0 0 var(--width) #f00`) is now red `COMPONENT_TOKEN_DRIFT`, as a literal alone is; before, it was skipped. A `var()` fallback and a colour function that reads a token are not literals.
- HT-139: the toolkit no longer assumes Figma is the design system's source of truth. README, `docs/POLICIES.md`, the skill and its references, schema descriptions, source comments and report/generated-CSS text say "the source" or "design system". Figma stays named where the text describes the one reader built so far (export, live read, write-back). Ruling-table identifiers (`figma` column and field) are unchanged. Output text moved with it: the report's `Source` column and `source sample` wording, generated-CSS header comments, and the ramp/raw-values lines; the goldens under `fixtures/` were regenerated, not hand-edited. Three law sentences changed (`never source-design pixels`, `the design source's panel`, `Source binding`); the discipline mirror pin moves with them.
- `handoff-to-code` description names the pair's JSON as the brief's *companion* again and says to load the skill first on either path, a Figma link to export or the other triggers. After the split below, an eval had the skill firing 2 of 9 times on a file-path ask, against 9 of 9 before; this wording brings it back most of the way. "Regenerate tokens" is no longer a description trigger (step 2 of the body still covers it). The Claude plugin host's description is 300 characters.
- `handoff-to-code` skill split for size: `SKILL.md` keeps the contract, every law sentence, the warning codes and one short paragraph per step, each pointing at the new `references/steps.md`, which holds every step in full under the same `### N.` headings (moved verbatim from the body). The Claude plugin host keeps its `## At JHD` lines word for word. The Claude plugin build goes from 4,605 to 1,500 words or fewer, under the 5,000-token budget a skill keeps after a context summary. The description leads with its triggers (a handoff file path, a Figma link to export, consume or build from the handoff, the export says, regenerate tokens, a brownfield brief) and is under 300 characters in the Claude plugin host. The step-detail tests in `skill-reuse-or-add` and `skill-close-out` read `references/steps.md`.

### Added

- `match`, `resolve` and `components` take `--config <mjs>`, like `bindings`: the config is validated against the schema, then the source is gated (`SOURCE_READER_NOT_BUILT`), and `sourceOf(config)` is passed to the ruling-table writers, which head the second column `figma` or `source`. Without `--config` every byte is as before. `matchCommand` is now async.
- A stated `source.label` names the source in the findings that name an export: both `conform` drift `CODE_ONLY_TOKEN` messages (a name the export never states, a raw value the export never states) read `the <label> export` in place of `the export`, and `bindings --config` appends ` (<label>)` to its `From <files>.` line. The default label changes no word, finding code or JSON key. `bindings` takes `--config <mjs>` to read it. Library: `sourcePhrase`; `conform` and `componentDrift` take `source`.
- `source: { kind, label? }` in the config names where the design system is authored (`figma`, `tokens-code`, `storybook`, `other`). Absent reads as `figma`, and stating `figma` changes no output byte. A source with no reader (every kind but `figma`) stops `generate`, `generateSet`, `run` and `conform --config` with `SOURCE_READER_NOT_BUILT` before any file is read or written. `bindings --config` validates and gates the same way; `contrast` and `ladder` take no config and are not gated, nor are `bindings`, `match`, `resolve` and `components` without `--config`. A `conform`-only config fragment is refused (spread your full config). Library: `sourceOf`, `assertSourceBuilt`.
- Ruling tables accept `source` as the name of the second column, read the same as `figma`; a table with both is an error, and a table with neither is skipped when a real one sits below it. The library writers (`renderMarkdown`, `renderRawValues`, `renderResolveMarkdown`, `renderResolveComponentMarkdown`) take `{ source }` and head the column `figma` for the default source and `source` for any other kind; the `match`, `resolve` and `components` commands pass it from `--config` (see the line below). Existing tables and reports are byte-identical.
- HT-138: `bindings --export <layer export json|json.gz|zip>… --variable <name|--css-name>… [--ds-export <export>] [--out <dir>] [--json]`: a binding map. For each variable, the nodes that bind it with property, enclosing component and instance, node path and exported frame; a zip's frame image is extracted to `<out>/frames/` and linked. Exports older than schema 12 and exports with no bindings are reported as such. Named gap: no per-consumer thumbnail (the exporter writes one image per exported frame).
- HT-135: `contrast` grades a ring effect style against both neighbours, per theme mode: the page outside it and the component fill inside it (`rings: [{ id, style, fill?, note? }]` in `pairs.json`; the export binds no style to a component, so the fill is named). New report section "Ring and focus styles: both neighbours"; `contrastReport` returns `rings` and `ringFails`; exit 1 when either side of a ring fails 3:1. Existing pair rows are unchanged. On the 16 Nov export the Action ring is 3.26 against the page and 2.97 (Time Circuits light) / 1.93 (Time Circuits dark) against its fill.
- `contrast --export <design-system-handoff> [--pairs <pairs.json>] [--brief <layer brief>] [--page <variable>] [--json]`: a contrast report. Every foreground/background pair is resolved in each theme mode of the export (alias chains followed; a variable that is a colour at an opacity is flattened over what sits behind it, the foreground over the flattened background) and graded against WCAG AA: 4.5 for text, 3 for large text and non-text. Pairs come from a `pairs.json` (`{ pairs: [{ id, fg, bg, use, note? }] }`, variable names only) and/or from a layer brief: every TEXT node and leaf shape bound to a colour variable against the nearest ancestor surface's fill (a node with no surface sits on `--page`, default `color/background/default/primary`). A brief's text pair is graded at 4.5 because the brief carries no large-text signal; name the pair in `pairs.json` with `use: "large-text"` to grade it at 3. The report lists what it did not grade (variable not in this export, fill bound to no variable, bound frame and instance strokes). Exits 1 when any pair fails. Library: `contrastReport`, `pairsFromBrief`, `colourResolver`.

## 0.18.0 — 2026-11-13

### Added

- `ramp --from-palette <name>=<#hex>…`: a brand palette with no ramps becomes a from-scratch colour system, with no export and nothing written. One default ramp (100–900) per brand colour, each hex exact at the step it reads at; same-hue colours that `mergeVerdict` accepts share one ramp; a brand near-black/grey is the neutral ramp, or one is derived at the hue of the darkest colour; each feedback role (error, success, warning, info) is covered by a brand hue within `--feedback-tolerance` degrees (default 30) or gets its own ramp (`--no-add-feedback` reports the gap instead). A brand hex that lands on an end step is reported; `--pin-end` moves it one step in. A brand colour named like a ramp the system adds (`neutral`, `error`, `success`, `warning`, `info`) keeps its name and the added ramp takes a numbered suffix; `neutral.ramps` lists every brand neutral. Library: `paletteToSystem` in `handoff-css/color-engine`.
- `components --ds-export` without `--export`: the profile is the Design System Handoff export's inventory itself (every library component with its properties, none counted as placed; `coverage.basis` is `inventory`), and `--src` compares the whole inventory against code. A layer export is still needed when no inventory is given.
- `components --src <code paths…>`: reads each React component's structure from code (props with optionality and defaults, variant options from string-literal unions and named aliases, booleans as false/true, the scanned components its JSX renders, whether it takes children) and compares it with the design export's components. Writes `component-code-compare.json` and `.md`: components matched (names equal once case and separators are set aside), design-only and code-only components, and per property matched, value gap or prop gap, plus composition (design nests a component the code does not render, and the reverse). Without `--src` nothing changes.

### Changed

- Component inventory is counted per library component, not per name: a name the library defines on more than one page (for example Media, List, FeatureText on both Block and Component) is one entry per page, so the total is no longer short. Profile rows and compare rows from an inventory carry `id` and `page`; `coverage.ambiguousNames` lists names defined on several pages, because a layer instance names the component, not its page, and `notSeen` lists every page of a name no layer placed. Resolve candidates carry their page.
- Colour engine: placement now follows the lightness ends a ramp is generated to. `nearestStep` puts a colour on the white-to-black ladder between the `lightMin` and `lightMax` it is given (a fitted system's, or the caller's), and the "place on the last step" cut-off is that same `lightMin`. With none given, the ladder (0.98 to 0.14) and the cut-off (0.30) are unchanged, so placement without named ends and the recorded golden are unchanged. On a fitted system, some colours place one step differently. New golden `fixtures/color-engine/placement-fitted.json.gz` (rebuild with `node test/placement-golden-build.mjs`).
- `components --need` with `--ds-export`: a need is ranked against the library's full `components[]`, not only the components a layer export uses. A library component no layer places can now be `REUSE`, `REUSE_WITH_PROP`, `PROP_GAP` or the nearest `SIBLING`; its candidate row says it is in the library and placed by no layer here. A component a layer does place keeps the layer's record. Without `--ds-export` nothing changes.

## 0.17.0 — 2026-11-12

### Added

- Design System Handoff schema 20 (figma-plugins): `components[]` lists every component and component set the file defines, once each (variants are not listed), with id, name, kind, page and property definitions, and `counts.components`. Present only when the file defines one. It is in `contentHash` and not in `designSystemStateHash`, so a new component never makes a token pair stale. A library component a file only places is not listed. `components[]` on an export that declares less than 20 is an error. The house preset accepts 20.
- `components --ds-export <design-system-handoff>.json…`: the inventory makes the total known. The profile (now `componentProfileVersion` 2, `schema/component-profile.v2.schema.json`; the v1 schema stays at `./schema/component-profile/v1`) reports `total`, `seenInInventory`, `outsideInventory` and `notSeen`. Without `--ds-export` it is as before ("of an unknown total"). An export that lists no components is refused, naming schema 20.

### Changed

- Component profile version 2 (`componentProfileVersion`, `schema/component-profile.v2.schema.json`). A component profile committed from an earlier release (version 1) needs one regenerate: run `handoff-css components … --out <dir>` again, and `components --check` reports it as out of date until you do.

### Fixed

- `resolve`: a `*` want binds a new name only to a candidate holding the value in every mode (it used the first mode); the 0.5 and 5 tolerances are in the README and tested either side, with `SIBLING`; the no-house-names test now bans quoted `light`/`dark`/`core`/`palette` and has no exemption.
- `system-profile.v1.schema.json` is closed (`additionalProperties: false`) with types on `source`, `ends`, `detectedBy`; the no-house-names test covers every file in `src/`; the synthetic test export passes `assertValidExport`.
- HT-109: `hsl()`/`oklch()` hues written in `turn`, `rad` or `grad` were read as degrees (a wrong colour, not reported
  unreadable). They are converted; an unknown hue unit drops the colour. `test/raw-values.test.mjs`.
- HT-110: two tokens of one kind with the same value are no longer left unbuilt. The closest token (then lowest name by
  `localeCompare`) is built with reason `tie-picked`; the report says which was picked and names the others, and a
  `use`/`keep` ruling still overrides. `tie` is no longer emitted.
- `themes.variants` now refuses a pairing that names the theme collection's default mode, as sibling or variant; it
  used to generate with that sibling claimed by nothing. `test/theme-variants.test.mjs`.

### Added

- HT-111 components/blocks: `handoff-css components` reads how a system builds its components (names, shared properties, nesting depth, token collections bound) from layer exports into `component-profile.json/.md` (`schema/component-profile.v1.schema.json`), counting components "seen of an unknown total", and `components --need` resolves a component or block need to `REUSE`, `REUSE_WITH_PROP`, `PROP_GAP`, `SIBLING`, `COMPOSE`, `NEW_COMPONENT` or a ruling (`schema/resolve-component-need.v1.schema.json`, rulings kind `resolve-component`). Skill step 3c and `references/reuse-or-add.md` § Components. `test/component-profile.test.mjs` over a flat and a tiered synthetic system and the JHD export.
- `handoff-css ramp` (HT-112): for a colour nothing in the system holds, proposes a whole primitive ramp in the system's own
  steps and naming (fitted to its ramps, or the engine's defaults), with a generated or caller-given name, and the step each
  named semantic colour uses in each mode and why. Writes `ramp-proposal.json` (patch, `schema/ramp-proposal.v1.schema.json`)
  and `ramp-proposal.md`; nothing is written into Figma. Exit `2` when a mapping has no passing step.
- Color engine (HT-119): `contrast`/`grade` (WCAG 2.x, AA text 4.5, large text and UI 3), `nearestPassingStep`, `mirrorStep`,
  `pullBack`. `test/color-engine-map.test.mjs`, `test/ramp.test.mjs`.
- `handoff-css/color-engine`: full primitive colour ramps for a system that has none that fit. `ramp` (one seed or several
  anchors merged, any step scale, anchors kept exact), `fitToSystem` (the system's scale, its ramps' median ends, its
  widest evenness and hue drift), `mergeVerdict` (lightness, evenness and hue drift decide; the pairing rule is a
  reason, not a veto), `nameColor` (Name that Color list, CC BY 2.5, opt-in), `auditRamp`, `DEFAULTS`. Ramp generation is
  a port checked string for string against 10,411 recorded cases (`test/color-engine-parity.test.mjs`). New dependency:
  culori 4.0.2 (MIT), pinned exactly.
- HT-111 (A-S2): `handoff-css resolve --export … --need <needs.json> [--rulings <md>] [--out <dir>] [--json]` turns
  a need (a name and/or a group, with the raw value wanted per mode) into ranked candidates with evidence and a verdict
  (`REUSE`, `SIBLING`, `MISMATCH`, `NEW_NAME`, `NEW_RAMP`, `RULED`, `RULING_STALE`), writes `resolve-report.json` and
  `.md`, reads rulings from the existing ruling table (kind `resolve-need`), and exits 2 while any need is open. It
  never invents a name; an open need carries the raw value as `assumed-ask`. Schemas `schema/resolve-need` and
  `schema/resolve-report`. `test/resolve.test.mjs`.
- `profile`: `siblingObservations` states a difference between two sibling groups as a fact (two groups cannot outvote
  each other, so it is never a gap); the sibling thresholds (3 groups, 50% overlap, strict majority) are in the README
  and the `.md` header. `schema/profile` is now an export (`handoff-css/schema/profile`).
- HT-111 (A-S1): `handoff-css profile --export <json|json.gz|zip> [--out <dir>] [--check]` writes `system-profile.json`
  and `system-profile.md`: the system's layers (from the alias graph), naming, groups, ramps (each with its own
  steps), sibling gaps (a leaf one group lacks that most of its family has, stated as a fact), what each mode means and
  how that was detected, scope and description coverage, and every existing variable name. Nothing is read from a house
  config; `--check` exits 1 naming the file that would change. Schema: `handoff-css/schema/profile`.
  `test/profile.test.mjs` (JHD v19 and a synthetic non-JHD export).
- `themes.variants` (P10b): a total theme can hand one sibling to a variant theme, e.g. `{ bttf: { dark: "bttf-dark" } }` emits
  `.bttf-dark, .bttf .dark, .bttf.dark` and `bttf` stops claiming `dark`. Optional; output without it is byte-identical.
  `test/theme-variants.test.mjs`.
- `match --export <brief .json>` (HT-102): values not bound to a Figma variable, from the link-run file's new
  `unboundValues` list, matched by value to the project's CSS custom properties of the same kind (colour, spacing,
  size, radius, border, type). Built with the token when it is the same (colour: CIEDE2000 ΔE < 1 and alpha equal;
  numbers: within 0.5px, px against rem at 16px); otherwise listed — `slightly-off` (ΔE < 5, token suggested),
  `between` (both neighbours), `outside`, `tie`, `no-tokens`, `no-match`. Ruling rows `raw-<kind>`, `use` or `keep`.
  Listed raw values never set the exit code. `src/raw-values.mjs`; worked example `fixtures/ht102-raw-values/`.
- Link-run schema v1: optional `unboundValues[]`. Brief schemas v10–v18: `companion` may be `null` — a layer that
  binds no variables, run from its link with no Design System Handoff export (HT-107).
- handoff-to-code § Brownfield: the raw-values step — build the token, or build the exact value with a deviation
  row; a listed value never stops a build. Adapters regenerated.

- `HAND_AUTHORED_MISSING` (HT-85): a missing hand-authored stylesheet (e.g. `src/styles.css`) is read as empty and reported, instead of
  crashing `run()` with ENOENT. The file is not created.
- Schema v18 (HT-80): `placedInstances[]` — every setting of every instance placed outside a component definition,
  at any depth, with the value here, the value the component ships at the same place (the outermost placed instance's
  main component; the component's own default for the outermost instance), `blockKnown`, `swappedHere`, `changedHere` —
  and `placements[]`, one per outermost placed instance. `./schema/brief/v18` export.
- `validate`: a setting of a placed instance with no row is `PLACED_ROW_MISSING`, a row with no setting behind it
  `PLACED_ROW_DANGLING`; for a v18 pair the markdown `### Placed Instances` section must list exactly the settings
  changed here and the same unchanged-placement lines (`PAIR_PLACED_ROW_MISMATCH`, `PAIR_PLACED_TABLE_MISMATCH`).
- `validate` re-derives what the exporter decided for a v18 brief: `changedHere` must follow from the values (a known, unswapped
  row is changed exactly when the value here differs from what the component ships; a swapped row is changed; an unknown
  block is never) — `PLACED_FLAG_MISMATCH`; `placements[]` must be the rows counted and the placed instances in the tree —
  `PLACED_COUNT_MISMATCH`; and the markdown section must say that every setting not listed uses the component's own —
  `PAIR_PLACED_SENTENCE_MISSING`.
- handoff-to-code, step 4 rule 12: the listed rows are ledger rows (layout config the build carries), a setting not
  listed uses the component's own, a changed row with no ledger row is red. Three law sentences; adapters regenerated.

### Added

- Schema v17 (HT-75, HT-76): `componentProperties[]` — every property the Figma properties panel shows,
  a component's own then each exposed nested instance's, one typed row each (value, the nested component's
  default, options, `own` / `exposed`, a proposed Props-by-default build class and CMS follow-through, `open`
  when the export cannot tell). On each instance, `component.exposed`, `component.exposedInstances[]`, and
  `default` / `options` on each prop. `./schema/brief/v17` export.
- `validate` checks the table against the layer tree for a v17 brief: a property the panel shows with no row
  is `PROPERTY_ROW_MISSING` (an error), a row with no property behind it is `PROPERTY_ROW_DANGLING`.
- handoff-to-code, step 4 rule 11: a table row is a ledger row (node id + property), a missing row is red;
  the proposal columns are built on and each `(open)` row is a `PROPERTY_CLASS_OPEN` ask that never blocks.
  Three law sentences added to the shared list; skill adapters regenerated.
- `validate` reads a v17 brief's markdown `### Component Properties` table against `componentProperties[]` row by row and
  column by column: a difference is `PAIR_PROPERTY_ROW_MISMATCH`, JSON rows with no section `PAIR_PROPERTY_TABLE_MISSING` (errors).
- `validateBriefJson` and `BRIEF_SCHEMA_VERSIONS` are reachable from the package entry, so the exporter's tests run
  the full brief check (schema and property rows), not the schema alone.

### Changed

- Comment and documentation wording: tracker ids and internal names removed from `src/cli.mjs`,
  `src/link-run.mjs`, `src/emit-tokens.mjs`, `src/exclude.mjs` and `docs/POLICIES.md`. No behaviour change.
- One word of generated output: the report's note on hidden variables now reads "(ruling 2026-11-02, …)"
  where it read "(operator ruling 2026-11-02, …)". The eight expected report fixtures are updated to match.

## 0.16.0 — 2026-11-02

### Added

- **A collection mode carries its dependents and its weights (P26, P21.6, P22).** For a mode that is
  neither a theme nor a layout width (Figma's `text-primitives` "outatime"), variables of other
  collections that alias a variable the mode changes (the layout role tokens, e.g.
  `--text-title-letter-spacing-200: var(--letter-spacing-400)`) are now re-declared under the mode
  attribute, in every media wrapper they are declared in, because a `var()` alias is resolved where
  it is declared and so never saw a mode set on a descendant. A STRING font-style variable resolves
  to a numeric weight in every mode from the export's own style-name table (a mode holding "Regular"
  gets the number the export states for "Regular", not the default mode's number repeated); a name no
  weight variable states a number for is left out of that mode with `FONT_WEIGHT_MODE_UNRESOLVED`. A
  TEXT style that binds a font-style variable emits `font-weight: var(<token>, <number>)`
  (`STYLE_CLASS_WEIGHT_BOUND`) instead of the bare number, so the mode can re-point it. Single-mode
  exports are unchanged except for the weight binding in generated style classes.
- **The link run's notes can sit beside the brief (HT-55).** Operator ruling 2 Nov 2026: a brief made
  from a link is exactly the plugin's. `design-handoff-script` now writes its own findings, sources and
  asks to `<brief>.link-run.json` (schema `design-handoff-link-run` v1, published as
  `handoff-css/schema/link-run`) and `.link-run.md`. `validate` finds the file beside the brief (or
  takes it by name), checks its shape, and reads the export set from it exactly as it did from `linkRun`
  inside the brief: `SET_MEMBER_MISSING`, `STALE_PAIR`, `DS_EXPORT_OUT_OF_DATE`, `LIVE_READ_OUT_OF_DATE`
  and every finding code are unchanged. The file names its brief by `contentHash`
  (`LINK_RUN_NOT_FOR_BRIEF`, error), and a brief that also carries `linkRun` is refused
  (`LINK_RUN_TWICE`, error). A brief with `linkRun` inside (made before this) and a plugin brief with
  none both validate as before. The `handoff-to-code` skill and its export-set reference say where the
  notes are.

### Changed

- **A hidden variable is no longer dropped (P7).** `hiddenFromPublishing` governs the Figma library
  only (operator ruling 2026-11-02: "hide from publishing is for figma only"). A variable hidden in
  Figma that nothing aliases is now emitted like any other token and appears as an ordinary
  reconciliation row; the HIDDEN class is gone from the summary and the report (`hiddenRows` stays
  on the result, always empty). PRIVATE (hidden and alias-reachable) and EXCLUDED are unchanged.
  Output moves for any export that carries hidden, unaliased variables: regenerate and review the
  added names.

## 0.15.0 — 2026-11-02

### Added

- **Measurements in the brief.** Schema `design-handoff` v16 is v15 plus `layerTree[].measurements[]`:
  each Dev Mode measurement, listed on the layer it starts from (end layer and name, sides, offset,
  note). The exporter writes v16 only when a layer has one. `validate` checks it.

### Changed

- **Annotations come from the layer.** The link-run script now reads what belongs to the layer
  (annotations in full, line caps, measurements, section radius, instance property order) from a
  live read of it through Figma MCP, never from the Design System Handoff export. `validate` asks
  for that read with `LIVE_READ_OUT_OF_DATE` when the brief's annotations are behind the layer
  (link-run `LIVE_READ_STALE`, or the older `ANNOTATION_NEWER_THAN_DS_EXPORT` /
  `DS_EXPORT_HAS_NO_ANNOTATIONS`), and no longer counts those as a Design System Handoff export out
  of date. The regenerate command it prints takes `--live`.

## 0.14.0 — 2026-11-02

### Added

- **HT-24 — the plugin's `.zip` is read directly.** `validate`, the generator's `--input` and
  `vendor` take the `.zip` the Design System Handoff plugin and `design-handoff-script` save,
  in place of the `.json` and `.md` inside it (`src/zip.mjs`, `node:zlib` only, stored and
  deflated entries; ZIP64 and encrypted zips refused by name).
- **HT-24 / HT-6 (d) — one design system split across Figma files generates as one.** `--input`
  may be given once per file, or `paths.input` may be a list. The exports are joined by variable
  key (`src/merge.mjs`, `generateSet` in the library), so an alias to a library variable is
  `var(--its-name)` rather than an inlined value. Proof: the 29 Oct export cut into a library file
  and a product file generates byte-identical tokens, theme and style classes to the uncut
  export. The join stops on `MERGE_KEY_CONFLICT`, `MERGE_NAME_COLLISION` and `MERGE_SAME_EXPORT`.
- The generator's summary prints `inputs N (…) — joined by variable key` when more than one
  export is given.
- **HT-27 slice 2 — the handoff-to-code skill reads the brief's `## Asks` statuses** (step 5b):
  answered → build the answer; waiting on Figma → build the answer and relay the note; assumed →
  build the suggestion; open → a reported item, never a guess. New deviation status `assumed-ask`
  (ruling ref = the ask key). Pairs with figma-plugins `design-handoff-script --answers`.

### Fixed (#44 review r1, before the tag)

- Two files' exports whose local ids collide (Figma numbers each file's variables and collections
  from scratch, so a library and the file using it can both hold `VariableID:1:10`) now join
  correctly: every variable and collection that has a key takes an id from it before the join (one
  without a key keeps its local id), and library
  aliases inside styles and sheets are relinked too. Before, an alias could resolve to the other
  file's variable of the same id.
- An export whose collections have no responsive or theme modes (a primitives-only library) has an
  empty `breakpoints.entries`; the schema now accepts it.

- A zip saved by macOS Finder reads: `__MACOSX/` and `._*` entries are skipped, and an entry that
  is not JSON is named (`<zip> › <entry>`) instead of a bare parse error.
- `vendor <zip>` takes the entry whose schema is `design-system-handoff`, never the first `.json`,
  and refuses a zip holding more than one, naming each.
- `MERGE_SAME_EXPORT` compares `contentHash`, so two different exports that share a name are
  joined, and a renamed copy of one export is still refused.

## 0.13.0 — 2026-10-31

### Added

- **HT-40 — the media list.** Schema `design-handoff` v15 is v14 plus `media[]`, one entry per
  visible image or video fill (layer, path, kind, full image hash, scale mode, crop, tile
  scale, rotation, size on screen), so a build knows what each spot needs. The plugin writes
  v15 only when the selection holds such a fill. The list has no file bytes and no alt text.
  `validate` checks it.
- `BRIEF_SCHEMA_VERSIONS` (from `src/brief.mjs`): every brief version the checker validates in full.

## 0.12.1 — 2026-10-31

### Fixed (`vendor` follow-ups from the #41 review)

- **HT-35 — an absolute `latest` symlink no longer drops the rest of the set.** `vendor` joined
  the link's target onto the root, so an absolute target named a folder that did not exist:
  carry-forward was skipped and the new folder held only the new JSON, while the command exited 0.
  The target is now resolved, relative or absolute; the "already holds this export" check reads
  through the same path.
- **HT-36 — `vendor <json>` with no `.md` no longer carries the old `.md` forward.** The previous
  export's `.md` was copied into the new folder beside the new JSON, unannounced. It is now left
  in the old version folder, and the command says so.

### Fixed (30 Oct process test)

- **HT-29 — a Design System Handoff `.md` is no longer read as a brief.** `validate` ran the
  design-handoff line grammar over the export's own markdown and reported 10 false errors
  (`MISSING_SECTION`, `ARTIFACT_LINE_MALFORMED`, …). It is now recognised by its
  `- Schema: \`design-system-handoff\`` line, reported as `design-system-handoff (md)` and
  skipped, and can no longer be picked as the brief's `.md` in a pair.
- **HT-31 — a brief reads the same alone and paired.** A node row whose copy (or a TEXT prop)
  spans lines carries its `[→]` link on the string's last line; the lone-markdown grammar read
  only the first, so 4 rows of the real overlay brief raised a false `NODE_LINK_MISSING`. The
  parser now follows the open quote. The paired path now reports `POLICY_VERSION_MISMATCH` too,
  from the same check, so both report the brief's units v5/v6 disagreement once.

### Added

- **`handoff-css vendor`** (HT-32). Adds a new export as a new `v<N+1>-<date>` folder (current
  set carried forward) and repoints `latest`, instead of a copy into `latest/` that overwrote the
  version folder it linked to. The `handoff-to-code` skill (step 1) and
  `references/export-set.md` now name it.

## 0.12.0 — 2026-10-30

### Added

- **Brownfield match** (`handoff-css match`, `src/match.mjs`, P26, HT-21). For a project with
  existing code and no Design System Handoff export: every Figma variable and component in the
  brief gets the closest code token or component, with name/value/usage evidence and a
  confidence, or is reported unmatched. Rulings (`use`/`new`/`skip`) are read back from the
  project's ruling table (`--rulings`); a stale `use` is `RULING_STALE`. Exit 1 until every
  item is ruled. The brief parser now also returns each v9 token row's `values` and the
  brief's `components`. The `handoff-to-code` skill gains § Brownfield and
  `references/brownfield.md`, and one law sentence.

### Changed (HT-25, HT-22)

- **A newer export passes with a warning.** A brief or Design System Handoff export whose
  `schemaVersion` is newer than this package knows is checked as the newest known version and
  passes with `SCHEMA_NEWER_THAN_CHECKER` warnings naming the version and each field it has
  never seen. A missing required field or a wrong type is still an error, so a newer export
  cannot reach `generate` broken. Supersedes 0.5.0's "an unknown future version fails at `/schemaVersion`".
  `generate` still refuses a version the consumer's config does not list.
- **`STALE_PAIR` names its fix**: the `design-handoff --regenerate` command when the export is
  the newer half, the run the brief names when it is the older.
- **`DS_EXPORT_OUT_OF_DATE`** (set, warning): the link-run findings that mean this file's
  Design System Handoff export is behind the file become one ask — that plugin run, by file.
- **Schema 12+ exports are closed at the top level** (`unevaluatedProperties: false`): a field
  the plugin adds without a new `schemaVersion` fails `validate`. figma-plugins validates what
  its plugins emit against these schemas (HT-22).
- `handoff-to-code`: a stale pair is brought up to date by the agent; the only ask is a Design
  System Handoff plugin run, named by file.

## 0.11.0 — 2026-10-30

### Added

- **Export sets** (`src/set.mjs`, HT-15/HT-6/HT-10). `validate` given a brief pair plus
  Design System Handoff exports adds a `(set)` result: the brief's `companion` hashes must
  match the given export of that name (`STALE_PAIR`), every export the link-run script
  joined (`linkRun.designSystemExports`) must be given as that run (`SET_MEMBER_MISSING`,
  `STALE_PAIR`), and every `linkRun.findings[]` entry is reported as a warning under its own
  code. `--spec-index <md>` resolves each spec the export carries without text to its file
  (`SPEC_NOT_INDEXED`, `SPEC_INDEX_PATH_MISSING`; `SPEC_TEXT_NOT_IN_EXPORT` without the
  flag). `test/validate-set.test.mjs` runs it on the script's own Navigation and Overlay
  exports (`fixtures/script-2026-10-29/`).
- Brief schema v14 (`schema/design-handoff.v14.schema.json`, `./schema/brief/v14`): v13 plus
  `specs[]` and `builtReference[]`, written when a selection holds a spec or a code layer.

### Fixed

- Design System Handoff schema 18 and 19 are accepted (`VALIDATED_SCHEMA_VERSIONS`, both
  export schema documents, the house preset's `schema.versions`), with their own fields typed:
  v18 `specs[]` / `builtReference[]`, v19 `annotations` (categories + annotations by node id)
  and `mixedStrokeCaps[]` (figma-plugins #28/#30). The current export is v19, so every real
  set run exited 1 at `validate` step 1 (reviewer amber A1 on #35). `test/schema-19.test.mjs`
  runs the operator's 29 Oct 22:03 export and its Overlay brief pair
  (`fixtures/jhd-v19-2026-10-29/`); a malformed v19 field and schema 20 are still refused.
- Brief schema v13 rejected every current export: it lacked the plugin's `screenshots`,
  layer `spacer`, and `string | null` annotation `labelMarkdown`/`categoryId`/`category`,
  and the script's `linkRun`. All five are now typed; the plugin's Navigation export and the
  script's both validate. (A v14 export fell back to v10 and reported 1,449 errors.)
- `handoff-to-code` skill: the canonical copy now carries what only the discipline plugin's
  copy had (Build standards 8-10, the aspect-lock reference section, the MCP and
  live-annotation lines in the plugin host), and the script approach — the export set,
  link-run findings (`references/export-set.md`) and the spec index.

- `bindParagraphIndent` (P25, `src/emit-styles.mjs`) — a TEXT style's
  `properties.paragraphIndent` (bound to `text/paragraph-indent` ->
  `--text-paragraph-indent` on the 8 `*-style1/indent/N` styles) is stated nowhere in
  the export's own `cssClass.declarations`, so the indent styles generated unindented
  (a plugin gap). Now appended as `text-indent: var(--text-paragraph-indent, 308px)`;
  an unbound non-zero indent emits `text-indent: <n>px`; indent 0 and a class that
  already states `text-indent` are unchanged. Finding `STYLE_CLASS_PARAGRAPH_INDENT_BOUND`.
  Against the 2026-10-06 export only those 8 styles change.

## 0.10.0 — 2026-09-28

### Added

- `bindProgressiveBlur` (P24, `src/emit-styles.mjs`) — every `effect/progressive-blur/N`
  EFFECT style states `blurType: "PROGRESSIVE"`, a `startRadius` and a start/end offset
  axis, but the plugin's own `cssClass` builder reads only
  `effects[0].boundVariables.radius` (the effect's terminal/end radius, always `blur-0`
  in this design system) — so every N emitted the identical
  `backdrop-filter: blur(var(--blur-0, 0px))` (a plugin gap, found regenerating
  `jhd-design-system` on `chore/ds-regen-v19-2026-09-28`). CSS has no gradient
  `backdrop-filter`, so this binds the same approximation a hand-authored progressive
  blur uses: `backdrop-filter: blur(<start radius, bound to the export's OWN
  `properties.boundVariables.effects[1]` token>)` uniformly, plus a `mask-image:
  linear-gradient(<axis from startOffset/endOffset>, black, transparent)` fading it out
  toward the end. Only applied when the effect's end radius is 0 (this design system's
  own convention) — a non-zero end radius raises `STYLE_CLASS_PROGRESSIVE_BLUR_UNRESOLVED`
  and is left verbatim rather than approximated wrong. A `blurType: "NORMAL"`
  `BACKGROUND_BLUR` (material blur, also a `backdrop-filter` declaration) is untouched —
  the guard is `blurType`, not the declaration's property name. `docs/POLICIES.md` gains
  a P24 section; `test/progressive-blur.test.mjs` (6 tests, fixture styles lifted verbatim
  from the real schema-17 design-system export).

## 0.9.0 — 2026-09-20

### Added

- `layout.breakpoints` (P6.1) — a house MIN-WIDTH THRESHOLD policy, `{ family: px }`
  keyed by `breakpoints.entries[].family`, that overrides the emitted `@media
  (min-width)` threshold and the matching `--breakpoint-<family>` token. A family
  absent from the map keeps the Figma sample `widthPx` unchanged; Figma's own
  `device/width` samples are never rewritten — this is a pipeline-policy layer on
  top of the sample, not a correction to it. Required in every config (may be `{}`).
  `src/report.mjs` §7 states both the emitted **Width** and the untouched **Figma
  sample** per mode whenever an override is in effect. Operator ruling 2026-09-20
  (lock row 31): *"I think our lg breakpoint starts too late, ideally starts at
  1025px"* / *"yes, 1440"* — the shipped `presets/jhd.config.mjs` now states
  `{ md: 768, lg: 1025, xl: 1440 }`; Figma's samples stay 375/768/1280/1920.

## 0.8.1 — 2026-09-19

### Fixed

- `bindParagraphSpacing` (P23, `src/emit-styles.mjs`) — 0.8.0 (`ea48aee`) emitted an
  unconditional `margin-block-end: var(<token>, <raw>px)` appended to every
  paragraph-spacing-bound TEXT style's own declarations: a trailing margin on every
  instance, not the gap between consecutive paragraphs. Reverted to an adjacent-sibling
  rule instead — `.<selector> + .<selector> { margin-block-start: var(<token>, <raw>px) }`
  — the same shape `jhd-design-system` already hand-authors on its own `body-style1-N`
  classes (#56, `1e79f3a`), so that hand-authored copy can retire once the design system
  regenerates against this. Per the spacer-margins mechanism
  (`handoff-to-code` § Build standards item 7) and operator ruling 2026-09-19: a paragraph
  gap is the space between paragraphs, never a trailing margin after the last one; 0.8.0's
  shape both added a spurious trailing gap and, alongside the hand-authored sibling rule,
  double-counted the gap between paragraphs. `docs/POLICIES.md` gains a P23 section
  stating the corrected shape. `STYLE_CLASS_PARAGRAPH_SPACING_BOUND` still fires once per
  bound style; its detail message now names the sibling rule. No migration for a 0.8.0
  consumer beyond regenerating. 453 tests (7 new/repointed in
  `test/paragraph-spacing-textwrap.test.mjs` and `test/styles-v13.test.mjs`), the v13
  fixture's `styles.generated.css` and `ds-from-handoff-report.md` regenerated for the new
  shape.

## 0.7.3 — 2026-09-16

`skills/handoff-to-code/SKILL.md` (single source; adapters rebuilt in
`dist/{standalone,claude-plugin,cursor,codex}` and `AGENTS.md` via
`scripts/build-skill-adapters.mjs`) gains four queued rows:

### Added

- §2 warning table: `UNCONVERTED` / `build.status: unresolved` — build the
  raw value as generated, file the missing divisor against the plugin as a
  deviation, never hand-divide.
- Build standards gain a 7th mechanism rule for Spacer instances, per
  `fleet/rulings/spacers-are-margins-2026-09-13.md`: the export's
  `spacer(edge:start|end|both|mid)` marker decides margin-on-block
  (`start`/`end`) vs container `gap` (`mid`); a Spacer never renders a DOM
  node.
- §7 deviation-table status renamed `drift` → `resolved-to-export`, per
  `fleet/rulings/export-values-win-no-drift-questions-2026-09-13.md`: an
  export/code disagreement resolves to the export without asking; the doer
  asks only when a token is missing or the export's value breaks something.
- §6 (`conform`) gains an enumeration step: grep for every rendering of the
  export's nodes (style classes, slot names, duplicate markup) before
  running `conform`, per
  `fleet/lessons/conform-every-rendering-not-the-component-file-2026-09-14.md`
  — a pass on the component file alone leaves sibling renderings unchecked.

`test/skill-law-sentences.mjs` updated to match (`**drift**` →
`**resolved-to-export**` and its sentence). 439 tests, no fixture or
generator code changed.

## 0.7.2 — 2026-09-16

Documentation-only release: no generator behaviour changed, no fixture moved.

### Added

- `docs/POLICIES.md` P9 records the 0.7.1 bare-pair COMPOSE_COLOR raw shape
  (`{ color, opacity }`, no `expressionFunction` wrapper) alongside the
  wrapped shape it already documented — same normalization
  (`composeColorAliasPair`), same generated-CSS guarantee, same test
  (`test/compose-color-bare-pair.test.mjs`). This closes the gap where the
  ruling landed in code and `CHANGELOG.md` but not in the policy doc.
- `README.md` — a "Roadmap — `conform` on a served DOM" section under
  `## CLI`, spec-only: `conform --url <served page>` would read
  `getComputedStyle()` off a live page instead of source CSS files, same
  finding vocabulary, not implemented in this release.

### Unchanged

- Every generator code path, every fixture, every test. `npm test` is
  byte-identical to 0.7.1's 439 passing tests.

## 0.7.1 — 2026-09-16

`generate()` (and the CLI) hard-failed on the 2026-09-16 14:05 export
(`fixtures/jhd-v17c-2026-09-16/`, the same export 0.7.0 added for the
typeRamp v3 fixture) with `unrecognised COLOR value {...}` at
`src/resolve.mjs:29`, called from `resolveValue`'s COLOR case.

**Diagnosis.** Figma's own API changed COMPOSE_COLOR's on-wire `raw` shape
between this export and the 2026-09-13 one of the same design system state
family: the wrapped form (`{ type: "VARIABLE_EXPRESSION", expressionFunction:
"COMPOSE_COLOR", expressionArguments: [colorArg, opacityArg] }`) became a
bare alias pair (`{ color: colorArg, opacity: opacityArg }`, no `type` / no
`expressionFunction` wrapper) — same two `VARIABLE_ALIAS` arguments, same
variables (`color/border/action/primary` and every other COMPOSE_COLOR
token), confirmed by comparing `color/border/action/primary`'s `bttf` mode
across both exports: identical argument ids, different wrapper. This is an
upstream export-shape change, not a new authoring pattern in the file — the
design-system-handoff plugin's own COMPOSE_COLOR detector does not recognise
the new shape yet, so every bare-pair mode's `build.status` reports
`"unresolved"` even though both arguments resolve cleanly in the export.

### Fixed

- `composeColorAliasPair` (`src/resolve.mjs`, exported) normalizes both raw
  shapes to `[colorArg, opacityArg]`. `resolveValue`'s COLOR case,
  `composeColor`, `composeColorNote`, `terminalNote`, and `exclude.mjs`'s
  alias-closure walk all go through it, so a hidden colour/opacity primitive
  behind either shape's argument still lands PRIVATE (P7), never HIDDEN.
- For the bare-pair shape, `composeColor` builds the relative-colour-syntax
  string itself (`rgb(from var(<color>) r g b / var(<opacity>))`) from the
  two resolved argument names, rather than trusting `build.css` — the
  plugin's own detector reports that shape `"unresolved"`. The wrapped
  shape's behaviour is completely unchanged: `build.status !== "resolved"`
  is still a hard failure for that form, and `build.css` is still emitted
  verbatim, never re-derived.
- `test/compose-color-bare-pair.test.mjs` — pins that `generate()` completes
  over the 2026-09-16 14:05 export, that the bare-pair shape emits
  byte-identical CSS to the wrapped shape's pinned string for the same
  argument pair, that a downstream alias's terminal comment stays symbolic,
  and that a genuinely malformed raw object (neither shape) is still a hard
  failure.

## 0.7.0 — 2026-09-16

Export (2026-09-16 14:05, schema 17, `policies.typeRamp` v3, design-system
state `8cb5f9d3`) adds `styles.TEXT[].typeRamp.textDecorationDetail`: the
underline/strikethrough geometry (`style`, `thickness`, `offset`, `skipInk`,
`color`) `buildTextDecorationDetail` (design-system-handoff plugin) states
beside `textDecoration`, plus the `css` map those compose to when
`build.status` is `resolved`. Schema 12's P21 contract already emits
`cssClass.declarations` verbatim, and the plugin already folds
`textDecorationDetail.build.css` into that array — so no generator code
changed to consume it. Blocked before this release: `validate` rejected
every TEXT style in a v3 export at `typeRamp.policyVersion` (`"3"` vs the v2
enum `["2"]`) — all 52 styles in the 2026-09-16 14:05 export.

### Added

- `typeRamp.policyVersion` enum widened `["2"]` -> `["2", "3"]`
  (`schema/design-system-handoff.v12plus.schema.json`); a v2 export still
  validates unchanged.
- `typeRamp.textDecorationDetail` schema `$defs.textDecorationDetail` — shape
  only (P14): `developerName`, `status`, `build.status`, and, when resolved,
  `build.value`/`build.css`/`cssProperties`/`buildReady`; when unresolved,
  `build.unresolved`. Optional on every text style — a v2 or v3 style with
  `textDecoration: "NONE"` states `build.value: null` and no `css`.
- `fixtures/jhd-v17c-2026-09-16/` — the real 2026-09-16 14:05 export (schema
  17, typeRamp v3) and its companion markdown, vendored verbatim with sha256
  provenance in `test/fixture.mjs`. `title-action-style1/200` and
  `body-action-style1/200` are the two styles pinned: both carry a resolved
  `textDecorationDetail` and both already fold its `css` into
  `cssClass.declarations`. `test/type-ramp-v3.test.mjs` pins the schema
  acceptance and the class emission (via `emitStyles` directly — this
  fixture's `color` collection carries an unrelated, pre-existing
  COMPOSE_COLOR raw-shape gap in `emitTokens`, filed separately, not touched
  here).

## 0.6.0 — 2026-09-13

Export (2026-09-13 17:08, schema 17, `policies.units` v6, design-system state
`4dd755a1`) closes the last UNCONVERTED family. Units v6 adds one rule:
letter-spacing and line-height variables resolve their font-size divisor from
sibling variables — same-step `size/<n>` for primitives,
`text/<fam>/font-size-<step>` for layout collections — so those cells arrive
`build.status: "resolved"` with their own `css` in `em` / unitless. The
generator emits that `css` verbatim, as it already does for every resolved
cell; no conversion code was added and P13 is untouched.

The export states its own delta: `changes.policyChanges: [{ field: "units",
before: "5", after: "6" }]`, `changes.summary.policyChanged: 1`, and nothing
else structural moved between 16 and 17.

### Added

- Schema version 17 accepted for validation (`VALIDATED_SCHEMA_VERSIONS`, both
  schema documents' `schemaVersion` enums, prose retitled "8-17" / "12–17") —
  8–16 unchanged.
- `fixtures/jhd-v17-2026-09-13/` — the real 2026-09-13 17:08 export (schema 17)
  and its companion markdown, vendored verbatim with sha256 provenance in
  `test/fixture.mjs`. All 57 typography tokens (19 `letter-spacing/*`, 38
  `line-height/*`) emit the export's own `css`; §6 UNCONVERTED is **0**, where
  the schema-16 export of the same system reports 19 raw-px rows.
  `test/schema-17.test.mjs` pins both halves.

### Changed

- `presets/jhd.config.mjs` `schema.versions` now runs `"7"`–`"17"`, so
  `jhd-design-system`'s `handoff.config.mjs` override can be dropped.
- The preset's open question 2 ("plugin publishes an associated font size vs
  stay raw px") is replaced by the 2026-09-13 ruling: the plugin resolves
  em/unitless per mode, the generator emits `build.css` verbatim.
  `docs/POLICIES.md` P4 records the same.

### Unchanged

- P13 and `cellTrust` — a cell the plugin still cannot resolve keeps emitting
  its raw source value with `UNCONVERTED:`. Every pre-17 fixture is
  byte-stable.

## 0.5.3 — 2026-09-13

Export (2026-09-13 05:49, schema 16, responsive policy v4, design-system state
`eab3d422`) fixes the 0.5.2 finding at its source: the plugin's `fluid-clamp`
`vw` coefficient is now `slopeRemPerPx × rootFontSizePx × 100`, so all 52 of
this export's fluid rules reproduce their own samples — zero
`FLUID_CLAMP_MISMATCH`. Schema 16 also adds a round-trip CSS self-check
(`FLUID_CSS_MISMATCH`, plugin-side), 2-distinct-value step-function detection,
and `changes.strategyChanged` — 123 variables whose responsive strategy
flipped between this export and its `eab3d422` baseline (mostly `none` →
`fixed`/`mode-stepped`, first-classification on variables the previous
snapshot left unclassified).

### Added

- Schema version 16 accepted for validation (`VALIDATED_SCHEMA_VERSIONS`, both
  schema documents' `schemaVersion` enums, prose retitled "8–16") — 8–15
  unchanged. `changes` (including `changes.strategyChanged` and
  `changes.summary.strategyChanged`) needs no new schema entry: the top level
  is already open by design (P14), and `changes` was never a typed structure —
  only `codeSyntax.WEB` and `responsiveBehavior.rules[]` are closed.
- `fixtures/jhd-v16-2026-09-13/` — the real 2026-09-13 05:49 export (schema
  16), `validate` reports zero `FLUID_CLAMP_MISMATCH` against it
  (`test/fluid-clamp.test.mjs`).

### Unchanged

- `fixtures/jhd-v15-2026-09-12/` stays red by design — the 0.5.2 finding was
  about that export's own numbers, and this release does not rewrite history.
  Byte-stable, still 53 `FLUID_CLAMP_MISMATCH`.

## 0.5.2 — 2026-09-12

Finding (2026-09-12, export 19:12 schema 15): the plugin's `responsiveBehavior`
`fluid-clamp` rules carry a `vw` coefficient 16× too small
(`slopeRemPerPx × 100` instead of `× 1600`) — `grid/col-span/col-span-1` flush
`clamp(1.953125rem, 0.5208vw + 0.000125rem, 10rem)` evaluates to 31.2px at
every sampled width against samples 31.25 / 64 / 106.7 / 160px. 53 of 71
fluid rules in that export miss their own samples by more than 2px; the
generator emits `css` verbatim (P11), so it never composed the wrong number —
it published the export's own wrong number unchecked.

### Added

- **`FLUID_CLAMP_MISMATCH` / `FLUID_CLAMP_UNPARSEABLE` (P11).** `validate` now
  evaluates every `fluid-clamp` rule's own `css` at each of its own samples'
  `widthPx` (root 16px) and compares to that sample's `rawPx`. A sample off by
  more than 0.125rem (2px) is `FLUID_CLAMP_MISMATCH`, naming the variable,
  layout variant, sample and both values; a `css` this checker cannot parse as
  `clamp(<min>rem, <slope>vw + <intercept>rem, <max>rem)` is
  `FLUID_CLAMP_UNPARSEABLE` instead of silently skipped. Both are red: `validate`
  exits non-zero and a consumer's own `tokens:check` refuses the export. The
  clamp itself is never recomputed or "fixed" here — the export is still the
  contract (P11), and the finding is the whole of this checker's output.
  `src/validate-export.mjs` (`evalClampPx`, `fluidClampFindings`), surfaced as
  `validateExport(doc).clampFindings` — separate from the schema `errors` that
  gate `assertValidExport`/`generate`, since a shape-valid export can still
  carry this semantic defect and `generate` still emits its `css` verbatim.
- Schema versions 14 and 15 accepted for validation (`VALIDATED_SCHEMA_VERSIONS`,
  both schema documents' `schemaVersion` enums) — 8–13 unchanged.
- `fixtures/jhd-v15-2026-09-12/` — the real 2026-09-12 19:12 export (schema 15),
  the fixture `validate` reports its 53 `FLUID_CLAMP_MISMATCH` findings against.

### Changed

- Every schema 8+ fixture's `validate` output now also carries whatever
  `FLUID_CLAMP_MISMATCH` count its own `fluid-clamp` rules produce — the same
  plugin defect predates the 19:12 export. Fixture files are byte-stable
  (nothing in any committed export.json changed); only the finding is new.
  Counts, pinned in `test/fluid-clamp.test.mjs`: `jhd-v8-2026-09-10` 14,
  `jhd-v8b-2026-09-10` 3, `jhd-v9-2026-09-11` / `v9b` / `v9c` 53 each,
  `jhd-v10-2026-09-12` 53, `jhd-v11-2026-09-12` 53, `jhd-v13-2026-09-12` 53,
  `jhd-v15-2026-09-12` 53. `jhd-v7b`/`jhd-v7c` (schema 7) are unaffected — schema
  7 is skipped, not validated.

## 0.5.1 — 2026-09-12

Design-system review of `feat/styles-v13` (2026-09-12), reds 1–4: a generated style class
was a plain, unlayered class — `@apply` from a consumer stylesheet failed with `Cannot
apply unknown utility class title-style1-200`, the rule sat above Tailwind's own
`@layer` cascade, and every TEXT class froze `font-family: "Suisse Intl"`, a literal no
`@font-face` in the site registers (its face is `--font-suisse` / DS `--font-sans`).

### Added

- **`config.styles.emit: "utility" | "class"` (P21).** House preset default `"utility"`:
  every style is written as `@utility <name> { … }` — a Tailwind v4 utility a consumer's
  own stylesheet can `@apply`, living in the utilities layer under the normal cascade.
  `"class"` keeps the bare `<selector> { … }` of 0.5.0. Declarations are still the
  export's, in order — this changes the rule's wrapper, nothing inside it.
- **Font-family binding (P21).** A TEXT declaration's `font-family` literal that equals
  the value of a font-family variable elsewhere in the export (`family/*`, or any STRING
  variable in a `font`/`family` group) is rewritten to
  `font-family: var(<that variable's WEB name>, <literal>)`, and the substitution is
  recorded as `STYLE_CLASS_FONT_BOUND`. No matching variable raises
  `STYLE_CLASS_FONT_LITERAL` and leaves the literal untouched. This is the one
  documented exception to P21's verbatim contract; every other byte stays the export's.
  On the v13 fixture, all 52 TEXT classes bind to `--family-font-sans`
  (`family/font-sans`, value `Suisse Intl`) — the plugin gap itself (stating the literal
  rather than its own `var()`) is reported to the plugin separately, not fixed here.

### Changed

- `fixtures/jhd-v13-2026-09-12/expected/styles.generated.css` and its report
  regenerated under the new house default (`@utility`, font-family bound). Every other
  fixture is byte-stable: none but v13 publishes a `cssClass`.

## 0.5.0 — 2026-09-12

`design-system-handoff` schema 12/13: the export now states its own CSS, so the generator
stops being a token-only consumer. A design system can delete its hand-authored type
utilities.

### Added

- **`styles.generated.css` (P21)** — one class per Figma style, from the export's own
  `cssClass`: **selector and declarations verbatim, in the export's order**, never derived
  from a style name and never recomputed from `properties`. TEXT, then EFFECT, then GRID,
  then PAINT. A style the export gives no `declarations` for is reported `NO-DECLARATIONS`
  and not emitted (PAINT is all of that case today). Named by the new, optional
  `paths.styles`; an export older than schema 12, or a config that names no path, writes
  **no file** rather than an empty one.
- **Hand-authored wins, per class (P21.1).** A selector the consumer declares at top level
  is MATCH / VALUE-DRIFT and is not emitted, exactly as P2 does per token. `@utility foo`
  compiles to `.foo` and therefore SHADOWS a generated class, but is not an unconditional
  declaration of it — the same reading `isGlobalScope` already takes — so it is reported,
  never obeyed. Sixteen shadows in `jhd-design-system/src/styles.css` today.
- **Two findings about the export (P21.2).** `STYLE_CLASS_LITERAL`: a declaration freezes a
  raw literal **outside every `var()`** for a property the same style binds to a variable.
  `STYLE_CLASS_UNSCOPED`: the selector is the style's bare `leafName`. Both fired on the
  13:28 schema-12 export (18 and 7); the plugin fixed both at the source, and both report
  zero on the 13:43 schema-13 export shipped here. Neither is ever repaired in this
  package — a rewritten selector would break P21's verbatim contract.
- **Numeric font weights (P22).** A STRING variable carrying schema 12's
  `fontWeightNumeric` emits the export's own number — `--weight-strong: 500`, not
  `"Medium"`. Nothing here maps a style name to a number; the report states the Figma style
  name and the export's confidence. A STRING without one stays quoted.
- **`cssCustomPropertySheets` cross-check (P21.3).** The export's own `:root` / theme blocks
  are read and **never emitted** — the consumer's policies decide what a token reads as, and
  two disagreeing stylesheets in one repo is the failure this package removes. Every
  declaration is compared against this run instead: 653 differ on the v13 export, including
  101 the plugin stringified an object into (`--delay-0: [object Object]`).
- **`schema/design-system-handoff.v12plus.schema.json`** — the 8-13 base document plus the
  four structures schema 12 introduced (`cssClass`, type ramp v2, `fontWeightNumeric`,
  `cssCustomPropertySheets`). `validate-export.mjs` dispatches on `schemaVersion`, so an
  8-11 export is not failed for lacking fields its own version never had. Published as
  `handoff-css/schema/export/v12plus`.
- **`fixtures/jhd-v13-2026-09-12/`** — schema 13, plugin export v17, generated
  2026-09-12T13:43:20.353Z, design-system state `eab3d422…498cc` (the same state `jhd-v11`
  was exported from). Ships the companion `.md`, the consumer's `styles.css` verbatim from
  `jhd-design-system`, and five `expected/*` artifacts. `test/styles-v13.test.mjs` pins them
  byte-for-byte and pins that the two findings still fire on a mutated copy, so a green run
  means "clean", not "switched off".

### Changed

- `schema/design-system-handoff.schema.json` accepts `schemaVersion` 8-13 (10 and 11 shipped
  and were generated from, but would have failed validation). The unknown-version tests are
  repointed from 10 to 14 — assertions unchanged, only the version they pin.
- `src/header.mjs`: the provenance header extracted from `emit-tokens.mjs` verbatim, so both
  generated stylesheets state the same export. Byte-neutral — every older fixture is
  unchanged.
- `presets/jhd.config.mjs`: `schema.versions` gains `10`-`13`; `paths.styles` added.
- `skills/handoff-to-code/SKILL.md`: bind the generated class, delete the shadowing
  `@utility`, report the two class findings rather than patching them. Adapters rebuilt.

## 0.4.3 — 2026-09-12

Design Handoff schema v11 (export v15+): explicit alignment. `gridPlacement` now carries
`justifySelf`/`alignSelf` on every grid child (`auto` when default), and every layout container
carries CSS-resolved `alignItems`/`justifyContent` beside Figma's own `align`/`justify`.

### Added

- **`schema/design-handoff.v11.schema.json`.** Types `alignSelf`/`justifySelf` as a closed enum
  of CSS values plus `auto`, and `alignItems`/`justifyContent` as a closed enum of CSS content
  values; `additionalProperties: false` throughout, including `gridPlacement` and `layout`. v10
  stays accepted — `src/brief.mjs` now dispatches the schema to validate a brief JSON against by
  its own `schemaVersion` (10 or 11), never a flag.
- **`fixtures/jhd-v11-2026-09-12/design-handoff-block-navigation.{json,md}`** replaced with the
  real 09:51 export (schema 11, export v15) — the 08:20 pair (schema 10, export v14) it
  superseded is gone from the tree.
- A mutation test proving an unknown alignment value (e.g. `gridPlacement.justifySelf`) fails
  schema validation, plus a parity test that a v10 brief (alignment fields stripped) still
  validates against schema v10.
- `src/validate-handoff-md.mjs`'s grid-table cell vocabulary now accepts the trailing
  `justifySelf:X alignSelf:Y` pair schema v11 prints after `col()`/`row()` cells.

### Changed

- `skills/handoff-to-code/SKILL.md`: alignment is written from the container's
  `alignItems`/`justifyContent` and the child's `alignSelf`/`justifySelf` as stated, never
  inferred. Adapters rebuilt (`npm run skills`).
- `package.json` `exports["./schema/brief/v11"]` publishes the new schema alongside the existing
  `./schema/brief` (v10).

## 0.4.2 — 2026-09-12

Operator ruling ("Responsive strategy"): *"let's follow what the plugin suggests."* The
generator now emits each variable's responsive value exactly as the plugin's
`responsiveBehavior` rule states, per layout variant.

### Changed

- **P11 un-holds `fluid-clamp` and `fixed`.** `presets/jhd.config.mjs`'s `responsive.honourClasses`
  now lists all four classes that can change output (`viewport-height`, `viewport-width`,
  `fluid-clamp`, `fixed`) instead of the viewport pair alone. Every `responsiveBehavior.rules[]`
  entry is honoured exactly as published, per `layoutVariant` — `fluid-clamp` emits the export's
  own `css: clamp(...)` verbatim, never recomputed; `fixed` collapses to one declaration per
  variant, or once on the base scope when every rule states `fixed`. `mode-stepped` stays
  per-breakpoint. A variable whose rule is genuinely `fluid-clamp`/`fixed` at one layout variant
  and `mode-stepped` at another (e.g. `--grid-col-start-2`: `fluid-clamp` at `default`/`flush`,
  `fixed` at `sidebar-main`/`sidebar-main-flush`) honours each variant independently.
- **§10 states an honoured variable's per-variant effect, not the last variant processed.**
  Previously a variable classed differently across layout variants had its single `Effect` cell
  silently overwritten by whichever variant the emitter reached last, understating what other
  variants actually did. `Effect` now names every distinct outcome and the variants that share it
  (`default/flush: fluid-clamp once per layout variant; sidebar-main/sidebar-main-flush: fixed
  once per layout variant`) — a report-only fix; the emitted CSS was already correct per variant.
- **`FIXED_VARIES_BY_MODE` / `CLAMP_WITHOUT_EXPRESSION` warn once per layout variant, not once per
  width sample.** An honoured `fixed` rule whose modes disagree is proved false before every
  width sample in that variant, not just the first; the warning is now deduplicated per variant
  (`src/emit-tokens.mjs`'s `uncollapsible` set), matching the existing per-variant dedupe for
  `VIEWPORT_CLASS_WITHOUT_FRACTION`. The variable-wide all-`fixed` collapse (0.3.1) also no longer
  double-warns when its own per-variant fallback re-checks the same disagreement.
- **§10 reports a strategy-count summary row** (`Strategy counts: fixed: 7 · fluid-clamp: 14 ·
  mode-stepped: 52 · viewport-height: 8 · viewport-width: 1`), collapsed over `source` — one
  number per `responsiveBehavior` strategy regardless of how the generator learned of it,
  alongside the existing per-(class, source) tally.
- **`fixtures/jhd-v11-2026-09-12/expected/*` regenerated** under the new preset default
  (`test/fixture.mjs`'s `consumerConfig042`). Every other fixture's `tokens.generated.css`,
  `theme.generated.css` and `exclusions.json` stay byte-identical under their own pinned configs
  (`consumerConfig`/`consumerConfig040` now pin `responsive.honourClasses` explicitly to the
  pre-0.4.2 viewport-only default, rather than inheriting it from the mutable preset); their
  `ds-from-handoff-report.md` gained only the new strategy-count summary line.

## 0.4.1 — 2026-09-12

The layer-brief markdown gets a JSON companion of its own (schema `design-handoff` v10),
and the brief's own grammar grows a ninth line vocabulary (export v11, schema `design-handoff`
v9/v10) alongside `handoff-to-code` hints the generator's node table can now carry.

### Added

- **`src/brief.mjs` — the brief JSON reader.** The Design Handoff plugin (export v14+) now
  emits `*-design-handoff.json` for the layer brief itself, distinct from the
  `*-design-system-handoff.json` the tokens come from. `validateBriefJson` checks its shape
  against `schema/design-handoff.v10.schema.json` (also published as `handoff-css/schema/brief`);
  `validateBriefPair` reconciles the brief JSON's identity fields (`schema`, `schemaVersion`,
  `contract`, `exportVersion`, `contentHash`, `designSystemStateHash`, and the companion block)
  against the markdown's front matter. The JSON is the contract; the markdown reconciles
  against it, never the reverse.
- **A light structural pass for a paired brief `.md`.** Once a `.json` naming schema
  `design-handoff` is given alongside its `.md`, `handoff-css validate` drops the markdown to
  front-matter-present + legend-present + identity-matches-JSON, instead of re-running the
  full v6/v9 line grammar. A lone `.md` (no companion given) still gets the full grammar
  unchanged — `validate-handoff-md.mjs` owns that path exactly as before; `brief.mjs` owns only
  the paired-identity reconciliation. This is the module boundary: grammar parsing stays in
  one file, brief-JSON/identity reconciliation in the other, and `src/cli.mjs` is the only
  place that decides which path a given file pair takes.
- **`schema/design-handoff.v9.grammar.md`** — the ninth schema-version line grammar the
  markdown parser accepts, adding node-table hints beyond `col-span N/M`: `col(S/N of M)`
  and `row(S/N)` (grid placement), `aspect: $token (stable|varies)`, `semantic(<tag>)`,
  `interactive(<events>)`, `states(<pseudo-classes>)`, `a11y(<attrs>)`, `position(sticky|fixed)`,
  `@container`, and `desc("…")`. Each is documented in `skills/handoff-to-code/references/
  schema-v9-hints.md` as a one-line mechanism rule for `handoff-to-code`, not style advice.
- **`fixtures/jhd-v11-2026-09-12/`** — the plugin's export v11 pair: brief `.json` + `.md`
  (schema `design-handoff` v10/v9), `export.json` (tokens), and `styles.css` (generated
  output). This is the fixture the DS parity test (`jhd-design-system`'s own suite) should
  point at going forward — it is the only fixture carrying both the brief JSON companion and
  the full schema-v9 node-hint vocabulary in one place.

### Changed

- **`skills/handoff-to-code/SKILL.md` trimmed to fit its 1,200-word ceiling.** The schema-v9
  node-hints table moved to `skills/handoff-to-code/references/schema-v9-hints.md` in full;
  the skill body keeps a one-paragraph pointer naming every hint. Body word count (frontmatter
  excluded, matching the discipline plugin's own ceiling test) is 1,090. No law sentence
  (`test/skill-law-sentences.mjs`) moved or changed; `description` is unchanged; every host
  adapter under `skills/handoff-to-code/dist/` was regenerated (`npm run skills`).
- **`schema/design-handoff.v10.schema.json` now constrains the shape, not just presence.**
  `additionalProperties: false` at the top level and on every `layerTree` node; typed shapes
  for `selectedNodes` (`{id, name}`), `componentIndex`, `variableTokens`, `prototypeFlows`,
  and `motionTransitionTokens` entries; `layerTree` nodes require `id, name, type, depth,
  visible` with typed optional fields (`dimensions`, `fills`, `strokes`, `cornerRadius`,
  `semantic`, `link`, `parentId`, `absolute`, `absoluteBounds`, `gridPlacement`, `layout`,
  `component`, `modes`, `clip`, `interactive`, `aspectRatio`, `annotations`, `constraints`,
  `text`, `children`) derived from the real contract file and the v11 fixture. A garbage
  node entry, a mistyped `selectedNodes`, or an unknown top-level/node key is now a
  validation failure (`test/brief.test.mjs`).
- **`test/fixture.mjs`'s `consumerCss(version)`** takes an optional `"v11"` argument
  returning `fixtures/jhd-v11-2026-09-12/styles.css` — its own hand-authored stylesheet
  rather than v8b's borrowed one. Every pre-0.4.x caller (`consumerCss()`, no argument)
  is unaffected and still gets v8b.

### Added (test)

- **`test/parity-v11.test.mjs`** — byte-identical parity pin for the v11 fixture, on the
  `parity-v10.test.mjs` pattern: `docV11()` + `consumerConfig040` + `consumerCss("v11")`
  against committed `fixtures/jhd-v11-2026-09-12/expected/*`, plus a determinism check.
  Zero warnings — every delay step is aliased to its duration step in this later export,
  closing the gap `test/motion-v10.test.mjs` pins against the v10 fixture.

### Unchanged

- Fixtures other than `jhd-v11-2026-09-12/` (whose data was unchanged) gain only their
  `expected/*` where new (`jhd-v11-2026-09-12/expected/*`, generated this round).

## 0.4.0 — 2026-09-12

Motion and aspect ratios become generator output instead of hand-authored copies.
Operator rulings 2026-09-12 (`2026-09-12-motion-token-naming`), against the design
system as export v11 authors it.

### Added

- **P19 — MOTION (`config.motion`).** A TIMING variable publishes in the unit
  `motion.timingUnit` names. Figma stores seconds; the house preset publishes
  **milliseconds**, because the ramp names each step for its milliseconds and
  `--duration-375: 0.375s` would lie about itself in the one place a reader looks. Float32
  noise is rounded off in seconds BEFORE the scale, or `0.1s` reads as `100.000001ms`.
  Easing needs no policy and gains no key: `LINEAR` emits the keyword `linear`, every other
  curve emits `cubic-bezier(…)` from the export's own control points.
- **`DELAY_NOT_ALIASED` (`motion.delayAliasOf`).** Ruling row 4 makes every delay step a
  Figma ALIAS of the duration step of the same value, *"so values can never drift"*. When
  Figma authors that, P5 emits `--delay-375: var(--duration-375)` with the terminal comment
  in milliseconds too. **The generator never pairs the two itself** — rewriting a literal
  delay on a value match looks identical today and silently overwrites the first delay that
  legitimately differs. It reports instead, naming the duration to re-point at. A delay with
  no matching duration step (`delay/50`) is not a finding.
- **P20 — ASPECT RATIOS (`config.aspect`).** Figma has no aspect-ratio TYPE, but it has
  STRING variables, and `core/aspect/{landscape, portrait, square, tall}` now hold `"3:2"`,
  `"4:5"`, `"1:1"`, `"2:3"`. Nothing is derived: they are ordinary published variables under
  their own `--aspect-<name>` names (P1), and this policy renders `a:b` as the CSS ratio
  `a / b`. Both spellings and decimals are read; every STRING outside `aspect.ratioPaths`
  stays quoted; a declared ratio path holding a non-ratio is a hard failure rather than a
  quoted passthrough that would surface in a browser.
- **`ASPECT_DESCRIPTION_DISAGREES` (`aspect.descriptionGroup`).** The per-column-span
  `layout/grid/aspect/*` heights stay EXCLUDED (P7) and still describe the ratio they were
  computed from, so each leaf group's descriptions are cross-checked against the authored
  variable of the same name. The finding changes **no value** — the authored variable is
  always the value; a stale description means a designer is reading the wrong number.
- **`conform` and the handoff-markdown parser are exported from the package entry.** The
  `exports` map publishes `.` only, so P16's checker was reachable from the CLI and from
  this repo's own tests and from nowhere else; `jhd-design-system` calls it from its suite.
  Exported as `conform`, `FINDINGS`, `renderConformMarkdown`, `renderConformJson`,
  `parseHandoffMarkdown`, `validateHandoffMarkdown`. The README's old deep-import examples
  (`handoff-css/src/conform.mjs`) never resolved and are corrected.
- **`fixtures/jhd-v10-2026-09-12/`** — the plugin's export v11 (schema 9, state
  `26351f7a…defc`), the design system as the rulings authored it: seven curve-family
  easings, `duration/0..2000` in 100 ms steps plus 375 and 750, `delay/0..1000` in 100 ms
  steps plus 50, 375 and 750, and the four `core/aspect/*` string variables.

### Known gap in the fixture

- **Not one of the fourteen delay steps is a Figma alias** in export v11, though the export
  carries 664 aliases elsewhere. Thirteen hold a duration step's value as their own literal,
  so a v10 run raises thirteen `DELAY_NOT_ALIASED` findings. The values are correct and
  nothing is blocked; ruling row 4's *no-drift* guarantee is simply not authored yet, and
  the fix is re-pointing thirteen variables in Figma. The generator emits them verbatim
  meanwhile and does not invent the aliasing.

### Changed

- `config.motion` and `config.aspect` are **required**. There are no defaults in this
  package by design — a silently defaulted house policy is how a token pipeline starts
  emitting values nobody chose. A consumer on the shipped preset inherits both.
- `resolveValue(v, mode, byId, cfg)` takes an optional fifth argument, the variable's
  collection, so P20 can tell a ratio path from any other STRING. Callers inside this
  package pass it; the default preserves the old behaviour.

### Unchanged

- The `jhd-v7b`, `jhd-v8b`, `jhd-v9`, `jhd-v9b` and `jhd-v9c` fixtures are byte-identical.
  Their `expected/*` are committed artifacts of exports that predate these rulings, so
  `test/fixture.mjs` states the policy they were produced under (`PRE_0_4_0`) rather than
  restating those exports as something they never said.

### For consumers adopting this

Six hand-authored declarations in `jhd-design-system/src/styles.css` are superseded and must
be deleted, or P2 keeps suppressing the generated token: the four `--aspect-*` copies,
`--duration-1600: 1.6s` (the file calls it *"not yet a Figma step"* — it is one now, and is a
VALUE-DRIFT row until the copy goes), and `--easing-linear` (kept by hand because the export
published the keyword; v11 authors the explicit `0,0,1,1` bezier, so it is a MATCH now).
`--duration-250` stays: there is still no `duration/250` in Figma. See `consumerCss040` in
`test/fixture.mjs`.

## 0.3.4 — 2026-09-11

Generated headers no longer print the export's filename.

### Fixed

- **Header `Source:` line now prints `doc.documentName`, never `doc.artifactFilename`.**
  Downloads keep a suffix so exports never overwrite each other on disk, but that suffix was
  leaking into `tokens.generated.css`, `theme.generated.css`, and the reconciliation report's
  `Export` row — a suffixed download moved generated output even though nothing about the
  design system changed. Fallback is `doc.artifact`, then a fixed string. Fixes
  `src/emit-tokens.mjs`, `src/emit-theme.mjs`, `src/report.mjs`; see P18 in `docs/POLICIES.md`.

## 0.3.3 — 2026-09-11

The plugin's export v4 adds a leading YAML front-matter block and turns the ragged
table-note cell into a proper `Notes` column.

### Added

- **`src/front-matter.mjs`: a minimal hand-rolled YAML front-matter reader.** Flat keys, one
  level of nested mapping, quoted strings, ints, and simple sequences of flat mappings — no
  YAML dependency. `parseHandoffMarkdown` reads a leading `---`/`---` block and exposes it as
  `parsed.frontMatter` (`null` when absent — every pre-export-v4 brief).
- **`FRONT_MATTER_MISMATCH` (error).** When an identity field is stated in both the front
  matter and the bold lines and they disagree, the field, the front-matter value and the
  bold-line value are all named. A field in only one source is not a mismatch.
- **The `Notes` header column.** A table whose last header cell is literally `Notes` accepts
  empty / `† <note>` / `† row-wrap: <free text>` cells there, never against the value-column
  vocabulary; `row.note` is populated the same way the legacy ragged trailing cell was. The
  legacy ragged form is unchanged and still accepted on tables without a `Notes` header.
- **`validation.findings` (schema 9+, optional).** `validateExport` surfaces each finding as
  a `PLUGIN_FINDING` warning. `figma.fileKey` accepts `string | null`.
- **`fixtures/jhd-v9c-2026-09-11/`** — export v4 (schema 9, state `bb6a0025…7224`) + brief v3,
  vendoring both halves of the plugin's 2026-09-11T09:47:02.715Z pair. Zero warnings; the
  generated artifacts differ from `jhd-v9b`'s only in the header (Source/Exported timestamps).

## 0.3.2 — 2026-09-11

The plugin's next export gave `⚠` one meaning (a raw value that should be bound) and moved
table/footnote/layout notes to `†`. The grammar reads both.

### Changed

- **`design-handoff.v6.grammar.md` + `validate-handoff-md.mjs`: single-meaning sigils.**
  A table's trailing note cell and a footnote line accept `† <note>` (the 2026-09-11 form)
  and the legacy `⚠ <note>` — both normalise to one `row.note` / `parsed.notes[].text` shape,
  sigil stripped. `⚠raw <value>` and the inline `⚠<value>` both mean unbound raw; `⚠ placeholder`
  is unchanged. Added `parsed.changes` for the `**Changelog**` block's `- **Node** #id — kind`
  rows. Vendored the plugin's 2026-09-11 v2 export as
  `fixtures/jhd-v9b-2026-09-11/design-handoff-block-navigation-v2.md`; it and the v1 sibling
  both validate with zero errors and zero warnings, and `conform` reads bindings from either
  identically.
- **`src/cli.mjs` `USAGE`: `conform` now names `--config` and `--allow-name`** — the
  reviewer's 2026-09-11 amber on P16 landing without them.

## 0.3.1 — 2026-09-11

The house export's last standing warning, and the checker's last standing red — both were
the tool refusing to take an answer it had been given.

### Added

- **P11's third silencing source: a rule-level `fixed`.** A variable inside a declared
  `viewport.groups` prefix whose every `responsiveBehavior` rule states `strategy: "fixed"`
  now classifies as `fixed` and emits ONE declaration on the base scope, with no
  `VIEWPORT_UNFLAGGED`. The warning asks "this group is a fraction of the screen; which
  fraction is this one?", and an all-`fixed` rule set answers *none — it is one value at
  every breakpoint*. That is a statement, not silence. Memo
  `2026-09-10-handoff-viewport-tokens-brief` addendum 1: "`fixed` -> one value".
  Proved before it collapses — the modes' own resolved values must agree, or the per-mode
  samples stand and `FIXED_VARIES_BY_MODE` says so — and gated on the same `viewport.groups`
  whitelist as the warning it replaces, so the per-variant `fixed` path outside every
  declared group is untouched.
- **`fixtures/jhd-v9b-2026-09-11/`** — the operator's 2026-09-11T07:31Z re-export (schema 9,
  same design-system state `bb6a0025…7224`, content hash `3dd36033…2aa4`), vendored whole:
  the JSON, its companion `design-system-handoff.md`, and the block-navigation layer brief
  from the same state at the same minute. `device/container-max-width` is now described
  "Fixed maximum container width (2156px across all breakpoints)" and carries the `fixed`
  rule. `test/parity-v9b.test.mjs` pins its artifacts byte-for-byte and asserts the run
  raises **zero** warnings.
- **A conformance allowlist (P16).** `--allow-name <name>` (repeatable) and the config's
  `conform.allowNames: []` — the same additive statement — for names that legitimately come
  from outside the export, such as the font face this package asks consumers to supply. An
  allowed name never raises `UNKNOWN_NAME`. It is not a mute button: a name the consumer's
  own stylesheet declares is still `LOCAL_ONLY`. `handoff-css conform` also takes
  `--config <mjs>`.

### Changed

- `--device-container-max-width` collapses from eleven identical `2156px` declarations to
  one on the base scope in the **v8b** and **v9** parity fixtures too — both exports state
  the `fixed` rule. v9's warning count goes 1 → 0 and v8b's 51 → 50; the vanished warning is
  `VIEWPORT_UNFLAGGED` on that same token, which is the whole point of the change. Nothing
  else in either artifact moves.
- `VIEWPORT_UNFLAGGED`'s detail now names all three signals it looked for, not two.

## 0.3.0 — 2026-09-11

Three joints in the plugin ↔ package ↔ skill pairing were soft: the package trusted any JSON
that named schema 8, the `handoff-to-code` skill existed as two hand-drifted copies, and
nothing checked a consumer's built CSS back against the export. Each is now a failing test.

### Added

- **Schema 9 support.** `fixtures/jhd-v9-2026-09-11/` vendors the operator's newest export
  (schema 9, generated 2026-09-11T06:35:12.600Z, same design-system state as v8b) and nav
  brief 6 (schema v6, companion moved to v9). Schema 9 is the same JSON shape as 8 — verified
  field by field before deciding — so `schema/design-system-handoff.schema.json`'s
  `schemaVersion` enum is `[8, 9]` rather than a second schema file; `VALIDATED_SCHEMA_VERSIONS`
  and the JHD preset's `schema.versions` both gain `"9"`. A schema version newer than every
  known one (e.g. a future 10) now fails at `/schemaVersion` instead of silently "skipping" —
  closes the gap where "unrecognized" could read as "passed." `test/parity-v9.test.mjs` pins
  the schema-9 device ramp byte-identical to v8b's; `test/responsive-census-v9.test.mjs` locks
  the export's own polish (every `viewport-*` rule under `device/`, every `viewportFraction` a
  whole percent) as a failing test against regression.
- **Export validation (P14).** `schema/design-system-handoff.schema.json` (draft 2020-12)
  states the shape the generator depends on — `codeSyntax.WEB` and `responsiveBehavior.rules[]`
  are closed, the viewport/clamp rules must carry the field they promise. `generate()` asserts
  it before emitting (schema 7 skips, legacy). `validateExport` / `assertValidExport` are
  exported, and the schema ships as `handoff-css/schema/export`.
- **Markdown grammar (P14).** `schema/design-handoff.v6.grammar.md` + `src/validate-handoff-md.mjs`:
  the layer brief's identity lines, companion block, Build standards 1–5, token rows, node
  rows and responsive grid tables, with `COMPANION_STATE_MISMATCH` (error) and
  `POLICY_VERSION_MISMATCH` (warning). `parseHandoffMarkdown` is the brief as data.
- **`handoff-css validate <file…> [--json]`** — one line per file, exit 1 on any error.
- **`handoff-css conform` (P16)** — a consumer's own CSS checked back against the pair:
  `UNKNOWN_NAME` / `LOCAL_ONLY`, `UNMAPPED_BINDING`, `SAMPLE_PX_LITERAL`, `GRID_ARITHMETIC`,
  `PLACEHOLDER_COPY`. Alias hops resolve, `@media` breakpoints are exempt, exit 1 on red.
  CSS only in 0.3.0: a binding that lives in markup is a named gap.
- **One skill, every host.** `skills/handoff-to-code/SKILL.md` is canonical;
  `scripts/build-skill-adapters.mjs` writes `dist/{standalone,claude-plugin,cursor,codex}` and
  the root `AGENTS.md`, and the committed outputs are asserted against a rebuild.

### Changed

- **Derived viewport fractions round to the percent the designer typed (P15).** A fraction the
  export derives (`244/812`) becomes `30dvh`, not `30.0493dvh`. If no whole percent is within
  `VIEWPORT_FRACTION_TOLERANCE`, three decimals are kept and `VIEWPORT_FRACTION_UNROUNDED`
  names the variable. The description path is untouched, so the house's shipped output does
  not move (`test/parity-v8b.test.mjs`).
- **First runtime dependencies:** `ajv`, `ajv-formats`. Nothing else.
- `bin/handoff-css.mjs` is now a wrapper over `src/cli.mjs` `dispatch(argv)`. Every pre-0.3.0
  invocation — bare, `--config`, `--check` — behaves exactly as before.

## 0.2.0

Responsive classes (P11), cell trust (P13), the alias block (P12), and the `handoff-to-code`
skill shipped with the package.

## 0.1.0

First release: tokens, the Tailwind `@theme` bridge, the reconciliation report and the
exclusions manifest, from a `design-system-handoff` export.
