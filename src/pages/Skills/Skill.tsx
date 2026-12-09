"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiTailwindcss,
  SiHtml5,
  SiNodedotjs,
  SiExpress,
  SiPostgresql,
  SiMongodb,
  SiPython,
  SiGit,
  SiGithub,
  SiPostman,
  SiNpm,
  SiVercel,
} from "react-icons/si";
import Navbar from "../../Global/components/Navbar";
import { getSkills, type ISkillDetail, type SkillCategory } from "../../store/skillSlice";
import { FaCode } from "react-icons/fa";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { Status } from "../../Global/types/types";


// iconKey from the database -> component.
// When you add a skill with a new icon, import it above and add it here.
const iconMap: Record<string, React.ElementType> = {
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiJavascript,
  SiTailwindcss,
  SiHtml5,
  SiNodedotjs,
  SiExpress,
  SiPostgresql,
  SiMongodb,
  SiPython,
  SiGit,
  SiGithub,
  SiPostman,
  SiNpm,
  SiVercel,
};


// panel text and layout, one entry per category
const GROUP_META: Record<SkillCategory, { title: string; blurb: string; span: string; cols: string }> = {
  frontend: {
    title: "Frontend",
    blurb: "Building interfaces that work well on phones, tablets and desktops.",
    span: "lg:col-span-3",
    cols: "grid-cols-2 sm:grid-cols-3",
  },
  backend: {
    title: "Backend",
    blurb: "The APIs, servers and databases behind the interface.",
    span: "lg:col-span-2",
    cols: "grid-cols-2",
  },
  tools: {
    title: "Tools",
    blurb: "What I use every day to write, test and ship code.",
    span: "lg:col-span-5",
    cols: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
  },
};

const CATEGORY_ORDER: SkillCategory[] = ["frontend", "backend", "tools"];
 
type Group = {
  title: string;
  blurb: string;
  span: string;
  cols: string;
  skills: ISkillDetail[];
};
 
function getIcon(iconKey: string) {
  return iconMap[iconKey] ?? FaCode;
}

// Some brand colours are plain white or black (Next.js, Express, GitHub, Vercel).
// White vanishes in light mode and black vanishes in dark mode,
// so for those we use the normal text colour, which follows the theme.
function themeSafe(hex: string) {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (h.length !== 6) return hex;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const brightness = (r * 299 + g * 587 + b * 114) / 1000; // 0 is black, 255 is white
  return brightness > 230 || brightness < 35 ? "var(--color-ink)" : hex;
}

// A see-through version of a colour, e.g. tint("#61DAFB", 40) is 40% strength
function tint(color: string, percent: number) {
  return `color-mix(in srgb, ${color} ${percent}%, transparent)`;
}

function SkillPanel({ group, index }: { group: Group; index: number }) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();

  const current = group.skills[active] ?? group.skills[0];
  const ActiveIcon = getIcon(current.iconKey);

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.2 + index * 0.12, ease: [0.22, 1, 0.36, 1] }}
      className={group.span}
    >
      <div className="relative h-full overflow-hidden rounded-[28px] border border-ink/[0.08] bg-ink/[0.02] p-6 sm:p-8">
        {/* Giant watermark icon of the active skill */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            aria-hidden
            initial={reduce ? false : { opacity: 0, scale: 0.85, rotate: -10 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.08, rotate: 8 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute -right-12 -top-12 sm:-right-8 sm:-top-8"
          >
            <ActiveIcon
              style={{ color: themeSafe(current.color) }}
              className="text-[160px] opacity-[0.08] sm:text-[220px]"
            />
          </motion.div>
        </AnimatePresence>

        <div className="relative">
          {/* Panel heading */}
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-semibold text-ink sm:text-xl">{group.title}</h2>
            <span className="text-sm text-neutral-500">{group.skills.length} skills</span>
          </div>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{group.blurb}</p>

          {/* Active skill readout */}
          <div className="mt-8 min-h-[64px]" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                {/* In light mode the colour is mixed with a little black so light colours
                    like React's cyan are still easy to read on white */}
                <p
                  className="text-2xl font-semibold tracking-tight text-[color:color-mix(in_srgb,var(--skill)_60%,black)] dark:text-[color:var(--skill)] sm:text-3xl"
                  style={{ "--skill": themeSafe(current.color) } as React.CSSProperties}
                >
                  {current.name}
                </p>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{current.note}</p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Skill chips */}
          <ul className={`mt-8 grid gap-3 ${group.cols}`}>
            {group.skills.map((skill, i) => {
              const Icon = getIcon(skill.iconKey);
              const isActive = i === active;
              const color = themeSafe(skill.color);

              return (
                <li key={skill.id}>
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(i)}
                    className="flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/60"
                    style={{
                      borderColor: isActive ? tint(color, 40) : tint("var(--color-ink)", 8),
                      backgroundColor: isActive ? tint(color, 8) : tint("var(--color-ink)", 2),
                    }}
                  >
                    <Icon
                      className={`shrink-0 text-2xl transition-transform duration-300 ${
                        isActive ? "scale-110" : ""
                      }`}
                      style={{ color: isActive ? color : "#737373" }}
                    />
                    <span
                      className={`truncate text-sm font-medium transition-colors duration-300 ${
                        isActive ? "text-ink" : "text-neutral-600 dark:text-neutral-400"
                      }`}
                    >
                      {skill.name}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </motion.section>
  );
}

export default function SkillsPage() {
  const reduce = useReducedMotion();
  const dispatch = useAppDispatch()
  const {skill,status} = useAppSelector((store)=>store.skill)

  useEffect(()=>{
    dispatch(getSkills())
  },[dispatch])

  // flat list from the API -> one group per category, empty ones dropped
  const groups: Group[] = useMemo(
    () =>
      CATEGORY_ORDER.map((category) => ({
        ...GROUP_META[category],
        skills: skill
          .filter((s) => s.category === category)
          .sort((a, b) => a.orderIndex - b.orderIndex),
      })).filter((group) => group.skills.length > 0),
    [skill]
  );

  return (
    <>
      <Navbar />
      <main className="relative min-h-screen overflow-hidden bg-page px-5 pb-24 pt-28 text-ink sm:px-8">

        <div className="relative mx-auto max-w-7xl">
          {/* Heading */}
          <motion.header
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="mb-10 max-w-2xl"
          >
            <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Skills</h1>
            <p className="mt-3 text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
              The languages, frameworks and tools I use to build web apps, from the interface to the
              database.
            </p>
          </motion.header>
           {status === Status.LOADING && <p className="text-sm text-neutral-500">Loading skills...</p>}

           {status === Status.ERROR && (
            <p className="text-sm text-neutral-500">Couldn't load skills. Try again in a bit.</p>
          )}
          {/* Bento grid */}
          {status === Status.SUCCESS && (

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
            {groups.map((group, i) => (
              <SkillPanel key={group.title} group={group} index={i} />
            ))}
          </div>
          )}
        </div>
      </main>
    </>
  );
}