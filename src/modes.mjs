// Policies P3, P6, P9.1, P10 — where a mode's declarations land: `:root`, a
// theme class, a `@media (min-width)` block, or a data-attribute selector.
// See docs/POLICIES.md.
import { cmp, fail, num } from "./resolve.mjs";

/**
 * Layout breakpoints, read from the export's own `breakpoints.entries` (one
 * row per layout mode: `widthPx`, `layoutVariant`) rather than scanning the
 * collection for a `device/width` variable — schema 6 publishes this as a
 * first-class array so the generator never has to go find it. An empty
 * `widths` map means the export did not publish a resolvable width for every
 * layout mode, and the generator falls back to the data-attribute placeholder
 * rather than guessing.
 *
 * P6 — under `layout.baseMode: "smallest-default-variant"`, `baseModeId` is
 * the mode with the SMALLEST `widthPx` among `layoutVariant === "default"`
 * entries, NOT the collection's own `defaultModeId`. Seeding the base from a
 * default mode that is not the narrowest inverts mobile-first: every token
 * below that mode's width silently falls back to its value.
 */
/**
 * P9.1 — the export's own `isTheme` flag on `breakpoints.entries` names every
 * theme mode directly, so the selector rule needs no collection-name check:
 * any mode id in this set gets `:root` (default) or its own class. Falls back
 * to an empty set if a future export drops the flag, which restores the
 * `themes.collection` gate in `placementsFor` — never silently drops the
 * per-theme split.
 */
export function themeModeIds(doc) {
  return new Set((doc.breakpoints?.entries ?? []).filter((e) => e.isTheme).map((e) => e.modeId));
}

/**
 * P6.1 — the house MIN-WIDTH THRESHOLD policy, `cfg.layout.breakpoints`: a
 * `{ family: px }` map (family = `breakpoints.entries[].family`, e.g. `"lg"`)
 * that overrides the emitted `@media (min-width)` / `--breakpoint-<family>`
 * threshold. A family absent from the map keeps the source sample `widthPx`
 * unchanged — the source's `device/width` variables are never rewritten; this is a
 * pipeline-policy layer on top of the sample, not a correction to it (lock
 * row 31: "my breakpoints in figma are fixed point within a range, i don't
 * have the same min max functionality in figma").
 */
export function thresholdPx(family, samplePx, cfg) {
  const override = cfg.layout.breakpoints?.[family];
  return typeof override === "number" ? override : samplePx;
}

export function layoutBreakpoints(doc, cfg) {
  const name = cfg.layout.collection;
  const layout = doc.collections.find((c) => c.name === name);
  const entries = (doc.breakpoints?.entries ?? []).filter((e) => e.collectionName === name);
  const widths = new Map();
  const samples = new Map();
  const variants = new Map();
  let baseModeId = null;
  let baseWidth = Infinity;
  for (const e of entries) {
    if (typeof e.widthPx !== "number" || !Number.isFinite(e.widthPx)) continue;
    const width = thresholdPx(e.family, e.widthPx, cfg);
    widths.set(e.modeId, width);
    samples.set(e.modeId, e.widthPx);
    variants.set(e.modeId, e.layoutVariant ?? "default");
    if ((e.layoutVariant ?? "default") === "default" && width < baseWidth) {
      baseWidth = width;
      baseModeId = e.modeId;
    }
  }
  // `baseMode: "collection-default"` restores the superseded rule, where the
  // collection's own `defaultModeId` seeded the unconditional base. That
  // inverts mobile-first for any consumer whose default mode is not its
  // narrowest, which is why "smallest-default-variant" is the other option.
  if (cfg.layout.baseMode === "collection-default") baseModeId = layout?.defaultModeId ?? null;
  const resolved = layout && widths.size === layout.modes.length;
  return resolved
    ? { widths, samples, variants, baseModeId }
    : { widths: new Map(), samples: new Map(), variants: new Map(), baseModeId: null };
}

/**
 * Where a mode's declarations land. `width` is the sort key (mobile-first
 * ascending); -1 is the unconditional base, which sorts first.
 * @returns {Array<{ media: string|null, selector: string, width: number }>}
 */
export function placementsFor(collection, mode, ctx, cfg) {
  const isDefault = mode.id === collection.defaultModeId;
  if (collection.modes.length === 1) return [{ media: null, selector: ":root", width: -1 }];
  if (ctx.theme.has(mode.id) || (ctx.theme.size === 0 && collection.name === cfg.themes.collection)) {
    // P3/P9.1 — driven by the export's own `isTheme` flag, so a third theme
    // mode needs no new code path here. The `themes.collection` gate only
    // applies if the export stops publishing `isTheme` rows at all.
    // P10 (total themes) is `themeSelector`.
    return [{ media: null, selector: themeSelector(collection, mode, isDefault, ctx, cfg), width: -1 }];
  }

  if (collection.name === cfg.layout.collection && ctx.layout.widths.size) {
    const width = ctx.layout.widths.get(mode.id);
    const variant = ctx.layout.variants.get(mode.id) ?? "default";
    const { selector } = variantBase(variant, cfg);
    const at = { media: `@media (min-width: ${num(width)}px)`, selector, width };
    // P6: the SMALLEST-width default-variant mode seeds the unconditional
    // base (not the collection's defaultModeId), so every layout token still
    // resolves below the smallest published sample width — mobile-first.
    return mode.id === ctx.layout.baseModeId ? [variantBase(variant, cfg), at] : [at];
  }

  // The default mode sits on `:root` AND under its own attribute: an element
  // that declares the default mode inside a scope that declared another mode
  // must resolve to the default again, and with no rule keyed on the default
  // mode's attribute it would inherit the outer mode's custom properties.
  const own = `[${modeAttribute(collection.name, cfg)}="${mode.name}"]`;
  if (isDefault) return [{ media: null, selector: `:root, ${own}`, width: -1 }];
  return [{ media: null, selector: own, width: -1 }];
}
/**
 * The unconditional (media-free) scope of one layout variant: `:root` for the
 * default variant, its `layout.variantAttribute` selector otherwise. It is
 * where the base mode's declarations land (P6) and where P11 puts a single
 * declaration that holds at every width — a viewport fraction or a `clamp()`.
 */
export const variantBase = (variant, cfg) => ({
  media: null,
  selector:
    variant == null || variant === "default"
      ? ":root"
      : `[${cfg.layout.variantAttribute}="${variant}"]`,
  width: -1,
});

/**
 * The data-attribute selector for a mode of a collection the export publishes
 * no width or theme semantics for. `modes.collectionModeAttribute` is a
 * template; `{collection}` is the collection name slugified.
 */
export const modeAttribute = (collectionName, cfg) =>
  cfg.modes.collectionModeAttribute.replace(
    "{collection}",
    collectionName.replace(/^\./, "").replace(/[^a-z0-9]+/gi, "-").toLowerCase(),
  );

/**
 * P3/P9.1 — a mode the export flags `isTheme: true` is selected by its own
 * class (`.<mode name>`), the default mode by `:root`.
 *
 * P10 — a mode named in `themes.total` is a TOTAL theme: while it is on the
 * document root, a nested sibling theme class (a per-section ground mode) must
 * not re-point tokens back to that sibling's values — proximity should not beat
 * the root theme. Mechanism: the total mode's block is also selected by
 * `.total .sibling` (0,2,0, beats the sibling's own 0,1,0 block for
 * descendants regardless of source order) and `.total.sibling` (0,2,0, the same
 * leak when BOTH classes land on one element, where plain `.total` would only
 * tie).
 *
 * This cannot rescue a token no total-mode block declares at all: specificity
 * decides between two competing declarations, it cannot conjure one. A
 * theme-bearing token must therefore be generated (covered automatically) or
 * hand-mirrored under the same selector list.
 *
 * Checked and rejected: deriving exclusivity from the export. `breakpoints.
 * entries` publishes `isTheme`/`theme`/`source`/`confidence` and no
 * exclusivity or ordering field, so there is nothing generic to hang it on —
 * hence a named list in config rather than an invented heuristic.
 *
 * Also rejected: emitting each sibling as `.sibling:not(.total *)`. That puts
 * the exclusion on a mode with no reason to know the total mode exists, and
 * the generated and hand-authored blocks share one selector, so every consumer
 * of the sibling's specificity would have to be revisited.
 */
export function themeSelector(collection, mode, isDefault, ctx, cfg) {
  if (isDefault) return ":root";
  const variants = cfg.themes.variants ?? {};
  checkVariants(collection, cfg, variants);
  // P10b — a variant mode claims the sibling a total theme handed over.
  const claimed = Object.entries(variants).flatMap(([total, pairs]) =>
    Object.entries(pairs)
      .filter(([, variant]) => variant === mode.name)
      .flatMap(([sibling]) => [`.${total} .${sibling}`, `.${total}.${sibling}`]),
  );
  if (!cfg.themes.total.includes(mode.name)) return [`.${mode.name}`, ...claimed].join(", ");
  const pairs = variants[mode.name] ?? {};
  const handed = new Set([...Object.keys(pairs), ...Object.values(pairs)]);
  const siblings = collection.modes.filter(
    (m) =>
      m.id !== mode.id && m.id !== collection.defaultModeId && ctx.theme.has(m.id) && !handed.has(m.name),
  );
  return [
    `.${mode.name}`,
    ...siblings.flatMap((s) => [`.${mode.name} .${s.name}`, `.${mode.name}.${s.name}`]),
    ...claimed,
  ].join(", ");
}

/** P10b — every `themes.variants` key must be a total theme; every sibling and variant a non-default mode of the collection. */
function checkVariants(collection, cfg, variants) {
  const names = new Set(collection.modes.map((m) => m.name));
  const base = collection.modes.find((m) => m.id === collection.defaultModeId)?.name;
  for (const [total, pairs] of Object.entries(variants)) {
    if (!cfg.themes.total.includes(total)) fail(`themes.variants: \`${total}\` is not in themes.total`);
    for (const [sibling, variant] of Object.entries(pairs)) {
      for (const name of [sibling, variant]) {
        if (!names.has(name)) fail(`themes.variants.${total}: no mode named \`${name}\` in collection \`${collection.name}\``);
        // The default mode is `:root`: it never claims a sibling, and no total theme claims it.
        if (name === base) fail(`themes.variants.${total}: \`${name}\` is the default mode of \`${collection.name}\`; a pairing must name two non-default modes`);
      }
    }
  }
}

// --- generation ------------------------------------------------------------

// Mobile-first: the unconditional base (width -1) first, then ascending
// min-width. Within a width, `:root` before the variant selectors that
// override it.
export function renderGroups(groups) {
  const out = [];
  const ordered = [...groups.values()].sort(
    (a, b) =>
      a.width - b.width ||
      (a.selector === ":root" ? -1 : b.selector === ":root" ? 1 : cmp(a.selector, b.selector)),
  );
  for (const g of ordered) {
    if (g.media) {
      out.push(`${g.media} {`, `  ${g.selector} {`, ...g.lines.map((l) => `    ${l}`), "  }", "}");
    } else {
      out.push(`${g.selector} {`, ...g.lines.map((l) => `  ${l}`), "}");
    }
  }
  return out;
}

/**
 * P26 — which variables must be re-declared under a collection-mode attribute.
 *
 * A custom property whose value contains `var()` is resolved where it is
 * DECLARED, then inherited as a resolved value. A layout role token such as
 * `--text-title-letter-spacing-200: var(--letter-spacing-400)` is declared on
 * `:root`, so a mode attribute set on a descendant that re-points
 * `--letter-spacing-400` never reaches it: the role keeps the default mode's
 * number. Re-declaring the alias under the attribute makes it resolve again
 * where the mode is set.
 *
 * For every non-default mode of a collection that is neither a theme nor a
 * layout width (so its placement is the plain `[attr="mode"]` selector), the
 * collection's variables whose value differs from the default mode's are the
 * CHANGED ones; every variable of another collection whose alias chain passes
 * through one of them (in any of its modes) is a DEPENDENT.
 *
 * @returns {Map<string, string[]>} dependent variable id -> mode selectors
 */
export function modeDependents(doc, ctx, cfg, isExcluded) {
  const out = new Map();
  for (const c of doc.collections) {
    if (c.modes.length < 2) continue;
    for (const mode of c.modes) {
      if (mode.id === c.defaultModeId) continue;
      const places = placementsFor(c, mode, ctx, cfg);
      const attr = `[${modeAttribute(c.name, cfg)}="${mode.name}"]`;
      if (places.length !== 1 || places[0].selector !== attr || places[0].media) continue;
      const changed = new Set();
      for (const v of c.variables) {
        const base = v.modes.find((m) => m.modeId === c.defaultModeId);
        const alt = v.modes.find((m) => m.modeId === mode.id);
        if (base && alt && JSON.stringify(base.raw) !== JSON.stringify(alt.raw)) changed.add(v.id);
      }
      if (!changed.size) continue;
      for (const other of doc.collections) {
        if (other === c) continue;
        for (const v of other.variables) {
          if (isExcluded(other, v, cfg)) continue;
          const hits = v.modes.some((m) => (m.alias?.chain ?? []).some((h) => changed.has(h.variableId)));
          if (!hits) continue;
          if (!out.has(v.id)) out.set(v.id, []);
          if (!out.get(v.id).includes(attr)) out.get(v.id).push(attr);
        }
      }
    }
  }
  return out;
}

/**
 * Where a dependent's declaration is mirrored: the same media wrapper, the mode
 * attribute in place of `:root` (ordered after it, so on the one element both
 * match the later rule wins), or — beneath a layout variant's selector — the
 * attribute on that element or on a descendant of it.
 */
export function mirrorPlacement(p, attr) {
  // `:root` alone, or `:root` beside the default mode's own attribute selector.
  if (p.selector === ":root" || p.selector.startsWith(":root, [")) return { ...p, selector: attr };
  return { ...p, selector: `${p.selector}${attr}, ${p.selector} ${attr}` };
}
