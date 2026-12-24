import type { Skill } from "../i18n/content";

/** A tool's logo on a light tile, so dark and colour marks both read on the coal band. */
export default function SkillIcon({ s, size }: { s: Skill; size: number }) {
  return (
    <span className="icon-tile grid shrink-0 place-items-center rounded-[6px]" style={{ width: size, height: size }}>
      {s.icon ? (
        <img src={`/icons/${s.icon}.svg`} alt="" draggable={false} style={{ width: size * 0.66, height: size * 0.66 }} />
      ) : (
        <span className="font-mono font-medium" style={{ fontSize: Math.max(9, size * 0.28) }}>
          Tos
        </span>
      )}
    </span>
  );
}
