import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { dicts, type Dict, type Lang } from "./content";

type Ctx = { lang: Lang; t: Dict; setLang: (l: Lang) => void };

const LangContext = createContext<Ctx | null>(null);
const KEY = "shin-lang";

function initialLang(): Lang {
  const param = new URLSearchParams(location.search).get("lang");
  if (param === "en" || param === "ja") return param;
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "en" || saved === "ja") return saved;
  } catch {
    /* storage blocked */
  }
  return navigator.language?.toLowerCase().startsWith("ja") ? "ja" : "en";
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* storage blocked */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === "ja" ? "森蔭 新二 — ソフトウェア工学専攻" : "Morikage Shinji — Software Engineering student";
  }, [lang]);

  const value = useMemo(() => ({ lang, t: dicts[lang], setLang }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used inside LangProvider");
  return ctx;
}
