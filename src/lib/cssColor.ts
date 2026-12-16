export type RGB = [number, number, number];

/** Reads a colour custom property from :root as 0-1 sRGB, via the canvas colour parser.
 *  Returns the fallback when the property is unset or not a colour. */
export function cssColor(name: string, fallback: RGB): RGB {
  const ctx = document.createElement("canvas").getContext("2d");
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (!ctx || !raw) return fallback;
  ctx.fillStyle = "#000";
  ctx.fillStyle = raw;
  const s = String(ctx.fillStyle);
  if (s.startsWith("#") && s.length === 7) return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255) as RGB;
  const m = s.match(/[\d.]+/g);
  return m && m.length >= 3 ? [+m[0] / 255, +m[1] / 255, +m[2] / 255] : fallback;
}

/** True when the custom property has a value on :root. */
export function cssHas(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() !== "";
}
