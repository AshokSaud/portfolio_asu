"use client";

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Code2,
  Database,
  MapPin,
  Plus,
  Server,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import Navbar from "../../Global/components/Navbar";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { getAbout } from "../../store/aboutSlice";
import type { IService } from "../../store/aboutSlice";
import { Status } from "../../Global/types/types";

/* ---------- Settings ---------- */

// same base you use for project images (the server, not the /api path)
const SERVER_URL = "https://asuportfolio-backend.onrender.com";

// icon name from the database -> lucide component
// add a new icon here when you use a new name in the admin panel
const iconMap: Record<string, LucideIcon> = { Code2, Server, Database, Wrench };

// these rarely change, so they stay in the frontend
const principles = [
  { title: "Keep it simple", color: "#61DAFB", text: "Clear code and clear design are easier to use and easier to maintain." },
  { title: "Keep learning", color: "#22C55E", text: "Every project teaches me something new, and I enjoy that part the most." },
  { title: "Communicate often", color: "#F59E0B", text: "I share progress early so there are no surprises at the end." },
];

/* ---------- Components ---------- */

const ease = [0.22, 1, 0.36, 1] as const;

function Panel({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease }}
      className={className}
    >
      <div className="group/panel relative h-full overflow-hidden rounded-[28px] border border-ink/[0.08] bg-ink/[0.02] p-6 sm:p-8">
        {children}
      </div>
    </motion.div>
  );
}

function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

function LocalClock({ timeZone }: { timeZone: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const format = () =>
      new Intl.DateTimeFormat("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone,
      }).format(new Date());
    setTime(format());
    const id = setInterval(() => setTime(format()), 1000 * 15);
    return () => clearInterval(id);
  }, [timeZone]);

  return (
    <p className="text-4xl font-semibold tabular-nums tracking-tight text-ink sm:text-5xl">
      {time ?? "--:--"}
    </p>
  );
}

function ServiceRow({ service, index }: { service: IService; index: number }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const Icon = iconMap[service.icon] ?? Code2;

  return (
    <li className="border-b border-ink/[0.08] last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={`service-${index}`}
        className="group flex w-full items-center gap-4 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/60 sm:gap-6 sm:py-6"
      >
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-colors duration-300"
          style={{
            color: service.color,
            borderColor: open ? `${service.color}66` : `${service.color}2E`,
            backgroundColor: open ? `${service.color}1F` : `${service.color}12`,
          }}
        >
          <Icon size={18} />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block text-base font-medium text-ink sm:text-lg">{service.title}</span>
          <span className="mt-0.5 block text-sm text-neutral-500">{service.short}</span>
        </span>

        <motion.span
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: reduce ? 0 : 0.3 }}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ink/10 text-neutral-600 dark:text-neutral-400 group-hover:text-ink"
        >
          <Plus size={16} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`service-${index}`}
            initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease }}
            className="overflow-hidden"
          >
            <div className="pb-6 pl-[60px] sm:pl-[68px]">
              <p className="max-w-xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{service.detail}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {service.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border px-3 py-1 text-xs"
                    style={{ color: service.color, borderColor: `${service.color}33`, backgroundColor: `${service.color}0F` }}
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

/* ---------- Page ---------- */

export default function AboutPage() {
  const dispatch = useAppDispatch();
  const { about, status } = useAppSelector((store) => store.about);
  const reduce = useReducedMotion();
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    dispatch(getAbout());
  }, [dispatch]);

  // loading and error states
  if (status === Status.LOADING || !about) {
    return (
      <>
        <Navbar />
        <main className="flex min-h-screen items-center justify-center bg-page text-neutral-600 dark:text-neutral-400">
          {status === Status.ERROR ? "Could not load this page. Please try again later." : "Loading..."}
        </main>
      </>
    );
  }

  const initials = about.name.split(" ").map((n) => n[0]).join("");
  const photo = about.photoUrl ? `${SERVER_URL}/uploads/${encodeURIComponent(about.photoUrl)}` : null;

  return (
    <>
      <Navbar />
      <main className="relative min-h-screen overflow-hidden bg-page px-5 pb-24 pt-28 text-ink sm:px-8">
        <div className="relative mx-auto max-w-7xl">
          {/* Heading */}
          <motion.header
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="mb-8 max-w-2xl"
          >
            <h3 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Who am I?</h3>
            <p className="mt-3 text-base leading-relaxed text-neutral-700 dark:text-neutral-300">
              A little about who I am, what I do and where I'm headed.
            </p>
          </motion.header>

          {/* Intro bento */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
            {/* Main intro */}
            <Panel className="lg:col-span-3 lg:row-span-2" delay={0.1}>
              <div className="flex h-full flex-col">
                <div className="flex items-center gap-5">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-3xl border border-ink/10 bg-ink/[0.04] sm:h-24 sm:w-24">
                    {photo && !photoFailed ? (
                      <img
                        src={photo}
                        alt={about.name}
                        onError={() => setPhotoFailed(true)}
                        className="h-full w-full object-cover grayscale transition duration-500 group-hover/panel:grayscale-0"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-2xl font-semibold text-neutral-700 dark:text-neutral-300">
                        {initials}
                      </span>
                    )}
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-ink sm:text-2xl">{about.name}</h2>
                    <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">{about.role}</p>
                  </div>
                </div>

                <div className="mt-8 max-w-2xl space-y-4">
                  {about.intro.map((p, i) => (
                    <p key={i} className="text-base leading-relaxed text-neutral-700 dark:text-neutral-300">
                      {p}
                    </p>
                  ))}
                </div>
              </div>
            </Panel>

            {/* Local time */}
            <Panel className="lg:col-span-2" delay={0.2}>
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-2 text-sm text-neutral-500">
                  <MapPin size={15} style={{ color: "#F97066" }} />
                  {about.location}
                </p>
                {about.openToWork && (
                  <span className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
                    <span className="relative flex h-2.5 w-2.5">
                      {!reduce && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-60" />}
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-500" />
                    </span>
                    Open to work
                  </span>
                )}
              </div>
              <div className="mt-6">
                <LocalClock timeZone={about.timeZone} />
                {about.replyNote && <p className="mt-2 text-sm text-neutral-500">{about.replyNote}</p>}
              </div>
            </Panel>

            {/* Quick facts */}
            {about.facts.length > 0 && (
              <Panel className="lg:col-span-2" delay={0.3}>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-6">
                  {about.facts.map((fact) => (
                    <div key={fact.id}>
                      <dt className="text-sm text-neutral-500">{fact.label}</dt>
                      <dd className="mt-1 text-sm font-medium text-neutral-800 dark:text-neutral-200">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              </Panel>
            )}
          </div>

          {/* Services */}
          {about.services.length > 0 && (
            <Reveal className="mt-24 grid grid-cols-1 gap-8 lg:grid-cols-5">
              <div className="lg:col-span-2">
                <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">What I can help with</h2>
                <p className="mt-3 max-w-sm text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
                  From a simple landing page to a full web app with a database.
                </p>
              </div>
              <ul className="lg:col-span-3">
                {about.services.map((service, i) => (
                  <ServiceRow key={service.id} service={service} index={i} />
                ))}
              </ul>
            </Reveal>
          )}

          {/* How I work */}
          <Reveal className="mt-24">
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">How I work</h2>
            <div className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-[28px] border border-ink/[0.08] bg-ink/[0.08] sm:grid-cols-3">
              {principles.map((p) => (
                <div key={p.title} className="bg-page p-6 transition-colors duration-300 hover:bg-ink/[0.02] sm:p-8">
                  <span className="mb-4 block h-1 w-8 rounded-full" style={{ backgroundColor: p.color }} aria-hidden />
                  <h3 className="text-base font-medium text-ink">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{p.text}</p>
                </div>
              ))}
            </div>
          </Reveal>

          {/* Closing */}
          <Reveal className="mt-24">
            <Link
              to="/contact"
              className="group flex flex-col gap-4 rounded-[28px] border border-ink/[0.08] bg-ink/[0.02] p-6 transition-colors duration-300 hover:border-ink/20 hover:bg-ink/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/60 sm:flex-row sm:items-center sm:justify-between sm:p-8"
            >
              <div>
                <p className="text-xl font-semibold text-ink sm:text-2xl">Have a role or a project in mind?</p>
                <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">I'd be happy to hear about it.</p>
              </div>
              <span className="flex h-12 w-12 shrink-0 items-center justify-center self-start rounded-full bg-ink text-page transition-transform duration-300 group-hover:rotate-45 sm:self-center">
                <ArrowUpRight size={20} />
              </span>
            </Link>
          </Reveal>
        </div>
      </main>
    </>
  );
}