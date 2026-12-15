type Segmenter = new (lang: string, o: object) => { segment(t: string): Iterable<{ segment: string }> };

/** Words for English, word-ish segments for Japanese, with the spaces kept as their own tokens. */
export function tokens(text: string, lang: string): string[] {
  if (lang === "ja") {
    const Seg = (Intl as unknown as { Segmenter?: Segmenter }).Segmenter;
    if (Seg) return Array.from(new Seg("ja", { granularity: "word" }).segment(text), (s) => s.segment);
    return Array.from(text);
  }
  return text.split(/(\s+)/);
}

/** True for a token that is only whitespace. */
export const isSpace = (tok: string) => /^\s+$/.test(tok);
