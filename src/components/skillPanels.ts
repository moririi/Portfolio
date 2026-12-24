import { skillRows, type Skill } from "../i18n/content";

export type Kind = "full" | "half" | "vert";
export type Tone = "ink" | "inv" | "lime";
export type Panel = { name: string; label?: string; kind: Kind; tone?: Tone };

/**
 * The drum is set like a poster: short names stand full height, long names
 * run up the panel, a few blocks are inverted and two carry the accent.
 */
export const PANELS: Panel[] = [
  { name: "Git", kind: "full" },
  { name: "TypeScript", kind: "vert" },
  { name: "JavaScript", kind: "vert" },
  { name: "React", kind: "full", tone: "inv" },
  { name: "Python", kind: "vert" },
  { name: "Flask", kind: "half" },
  { name: "Docker", kind: "vert" },
  { name: "C++", kind: "full", tone: "lime" },
  { name: "Tailwind CSS", kind: "vert" },
  { name: "Java", kind: "full" },
  { name: "Next.js", kind: "vert", tone: "inv" },
  { name: "Vite", kind: "half", tone: "lime" },
  { name: "Arduino", kind: "vert" },
  { name: "HTML", kind: "full" },
  { name: "VS Code", kind: "vert" },
  { name: "SQLite", kind: "vert" },
  { name: "CSS", kind: "full", tone: "inv" },
  { name: "Node.js", kind: "vert" },
  { name: "Sass", kind: "half" },
  { name: "MySQL", kind: "vert" },
  { name: "GitHub", kind: "vert", tone: "inv" },
  { name: "Tricentis Tosca", label: "Tosca", kind: "vert" },
  { name: "Figma", kind: "full" },
];

export const toneClass: Record<Tone, string> = {
  ink: "bg-ground-hi text-ink",
  inv: "bg-ink text-coal",
  lime: "bg-lime text-on-lime",
};

export const lookup = new Map<string, { s: Skill; cat: number }>();
skillRows.forEach((row, cat) => row.forEach((s) => lookup.set(s.name, { s, cat })));
