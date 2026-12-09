

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
// These paths are for src/Global/components/Navbar.tsx
import Banner1 from "../../assets/Banner1.png";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { getProfile } from "../../store/heroSlice";


// ---------- Change these ----------

const links = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/project" },
  { label: "About", href: "/about" },
  { label: "Skills", href: "/skills" },
  { label: "Contact", href: "/contact" },
];

// Shown in the sidebar after your role, e.g. "FULL STACK DEVELOPER FROM NEPAL"
const LOCATION = "From Nepal";
const FLAG = "🇳🇵";

// Your profile links for the sidebar. Any link left empty won't show.
const SOCIAL_LINKS: { name: SocialIconName; label: string; href: string }[] = [
  { name: "facebook", label: "Facebook", href: "" },
  { name: "instagram", label: "Instagram", href: "https://instagram.com/ashok_saud_9" },
  { name: "linkedin", label: "LinkedIn", href: "https://linkedin.com/in/ashoksaudnp" },
  { name: "github", label: "GitHub", href: "https://github.com/AshokSaud" },
];

// ----------------------------------

// Social icons from Font Awesome Free (CC BY 4.0).
// Saved as plain SVG shapes so you don't need to install an icon package.
type SocialIconName = "facebook" | "instagram" | "linkedin" | "github";

const socialIcons: Record<SocialIconName, { viewBox: string; d: string }> = {
  facebook: {
    viewBox: "0 0 448 512",
    d: "M400 32H48A48 48 0 0 0 0 80v352a48 48 0 0 0 48 48h137.25V327.69h-63V256h63v-54.64c0-62.15 37-96.48 93.67-96.48 27.14 0 55.52 4.84 55.52 4.84v61h-31.27c-30.81 0-40.42 19.12-40.42 38.73V256h68.78l-11 71.69h-57.78V480H400a48 48 0 0 0 48-48V80a48 48 0 0 0-48-48z",
  },
  instagram: {
    viewBox: "0 0 448 512",
    d: "M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z",
  },
  linkedin: {
    viewBox: "0 0 448 512",
    d: "M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z",
  },
  github: {
    viewBox: "0 0 496 512",
    d: "M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3.3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5.3-6.2 2.3zm44.2-1.7c-2.9.7-4.9 2.6-4.6 4.9.3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48.1-33.6 69-27 13.7 34.7 5.2 61.4 2.6 67.9 16 17.7 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1C428.2 457.8 496 362.9 496 252 496 113.3 383.5 8 244.8 8zM97.2 352.9c-1.3 1-1 3.3.7 5.2 1.6 1.6 3.9 2.3 5.2 1 1.3-1 1-3.3-.7-5.2-1.6-1.6-3.9-2.3-5.2-1zm-10.8-8.1c-.7 1.3.3 2.9 2.3 3.9 1.6 1 3.6.7 4.3-.7.7-1.3-.3-2.9-2.3-3.9-2-.6-3.6-.3-4.3.7zm32.4 35.6c-1.6 1.3-1 4.3 1.3 6.2 2.3 2.3 5.2 2.6 6.5 1 1.3-1.3.7-4.3-1.3-6.2-2.2-2.3-5.2-2.6-6.5-1zm-11.4-14.7c-1.6 1-1.6 3.6 0 5.9 1.6 2.3 4.3 3.3 5.6 2.3 1.6-1.3 1.6-3.9 0-6.2-1.4-2.3-4-3.3-5.6-2z",
  },
};

type Theme = "light" | "dark";

// The small script in index.html already added "dark" to <html> if needed,
// so we start from whatever it picked
const getStartTheme = (): Theme =>
  document.documentElement.classList.contains("dark") ? "dark" : "light";

// Round button used for the menu button (mobile) and the theme button (mobile and desktop).
// White with a dark icon in light mode, dark with a white icon in dark mode.
// It has its own background so it shows up on any photo or page colour.
const roundBtn =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/80 text-gray-900 shadow-sm backdrop-blur transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F472B6] dark:bg-black/50 dark:text-white dark:hover:bg-black/70";

const ThemeIcon: React.FC<{ theme: Theme }> = ({ theme }) =>
  theme === "dark" ? (
    // Sun: shown in dark mode, tap to go light
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  ) : (
    // Moon: shown in light mode, tap to go dark
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );

// ================= Mobile sidebar =================

type MobileSidebarProps = {
  open: boolean;
  onClose: () => void;
};

const MobileSidebar: React.FC<MobileSidebarProps> = ({ open, onClose }) => {
  const dispatch = useAppDispatch();
  const { profile } = useAppSelector((store) => store.hero);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // If someone opens the menu on a page that didn't load your profile yet, load it now
  useEffect(() => {
    if (open && !profile) dispatch(getProfile());
  }, [open, profile, dispatch]);

  // While open: Escape closes it, the page behind can't scroll,
  // and keyboard focus moves to the close button
  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const name = profile?.name ?? "";
  const role = profile?.role ?? "";
  const socials = SOCIAL_LINKS.filter((social) => social.href);
  const year = new Date().getFullYear();

  return (
    // "invisible" when closed so nothing inside can be clicked or tabbed to.
    // It shows straight away on open, and waits for the slide-out on close.
    <div
      id="mobile-sidebar"
      className={`fixed inset-0 z-50 font-[Inter,sans-serif] lg:hidden ${
        open ? "visible" : "invisible transition-[visibility] duration-300"
      }`}
    >
      {/* Dim background. Tapping it closes the menu. */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Close button, just outside the panel on the right */}
      <button
        ref={closeBtnRef}
        type="button"
        onClick={onClose}
        aria-label="Close menu"
        className={`absolute left-[calc(min(78%,20rem)_+_0.5rem)] top-4 flex h-10 w-10 items-center justify-center text-white transition-opacity duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
          open ? "opacity-100" : "opacity-0"
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          className="h-8 w-8"
          aria-hidden="true"
        >
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>

      {/* The panel, slides in from the left */}
      <aside
        className={`absolute inset-y-0 left-0 flex w-[78%] max-w-[20rem] flex-col overflow-y-auto bg-gray-100 px-6 py-12 text-center shadow-2xl transition-transform duration-300 dark:bg-[#111116] ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Round profile photo. Change the two numbers if your face isn't centred. */}
        <img
          src={Banner1}
          alt={name || "Profile photo"}
          className="mx-auto h-32 w-32 shrink-0 rounded-full object-cover object-[38%_18%]"
        />

        <h2 className="mt-6 font-serif text-2xl font-bold text-gray-900 dark:text-white">
          {name}
        </h2>

        <p className="mt-2 text-xs uppercase tracking-wide">
          {role && <span className="text-red-600 dark:text-red-400">{role} </span>}
          <span className="text-gray-600 dark:text-gray-300">{LOCATION}</span>
          <span aria-hidden="true" className="ml-1">
            {FLAG}
          </span>
        </p>

        <nav className="mt-10">
          <ul className="flex flex-col items-center gap-2">
            {links.map((link) => (
              <li key={link.href}>
                <NavLink
                  to={link.href}
                  end={link.href === "/"}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `inline-block py-1.5 text-sm uppercase tracking-[0.15em] transition ${
                      isActive
                        ? "text-red-600 underline decoration-2 underline-offset-8 dark:text-red-400"
                        : "text-gray-700 hover:text-red-600 dark:text-gray-300 dark:hover:text-red-400"
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* Bottom part: copyright and social icons */}
        <div className="mt-auto pt-12">
          <p className="text-sm text-gray-500 dark:text-gray-400">© {year} All rights reserved</p>
          {name && <p className="mt-2 text-red-600 dark:text-red-400">{name}</p>}

          {socials.length > 0 && (
            <ul className="mt-6 flex justify-center gap-6">
              {socials.map((social) => (
                <li key={social.name}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="block text-red-600 transition hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox={socialIcons[social.name].viewBox}
                      fill="currentColor"
                      className="h-6 w-6"
                      aria-hidden="true"
                    >
                      <path d={socialIcons[social.name].d} />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
};

// ================= Navbar =================

const Navbar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>(getStartTheme);

  const closeMenu = useCallback(() => setOpen(false), []);

  // Watch the scroll position:
  // "scrolled" = moved down a little, "pastHero" = scrolled past the desktop home photo
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
      setPastHero(window.scrollY > window.innerHeight - 80); // the photo is one screen tall
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const { pathname } = useLocation();
  const isHome = pathname === "/";
  // Desktop links are white only while they sit over the dark home photo.
  // Everywhere else they follow the light/dark theme.
  const onDarkHero = isHome && !pastHero;
  // Once the page scrolls under the navbar, give it a background so the links stay readable
  const showBar = isHome ? pastHero : scrolled;

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem("theme", next); // remember it for next visit
    } catch {
      // Some browsers block storage. The theme still changes for this visit.
    }
    setTheme(next);
  };

  const themeLabel = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-20 font-[Inter,sans-serif] transition-colors duration-300 ${
          showBar ? "lg:bg-page/80 lg:shadow-sm lg:backdrop-blur" : ""
        }`}
      >
        <nav className="flex w-full items-center px-5 py-4 sm:px-8 lg:px-20 lg:py-5">
          {/* Mobile: menu button on the left */}
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-sidebar"
            className={`${roundBtn} lg:hidden`}
          >
            <span className="flex w-5 flex-col gap-[5px]" aria-hidden="true">
              <span className="block h-[2px] w-full rounded bg-current" />
              <span className="block h-[2px] w-full rounded bg-current" />
              <span className="block h-[2px] w-full rounded bg-current" />
            </span>
          </button>

          {/* Desktop: logo */}
          <Link
            to="/"
            className={`hidden font-[Space_Grotesk,sans-serif] text-lg font-semibold tracking-tight transition-colors lg:block ${
              onDarkHero ? "text-white" : "text-ink"
            }`}
          >
            dev<span className="text-[#F472B6]">.</span>Ashok
          </Link>

          {/* Desktop: links */}
          <div className="ml-auto hidden items-center gap-12 lg:flex">
            {links.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className={`text-sm transition ${
                  onDarkHero ? "text-white/75 hover:text-white" : "text-ink/70 hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Theme button: right corner on mobile, after the links on desktop.
              Only one icon is drawn at a time. It turns half a circle when you switch. */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={themeLabel}
            className={`ml-auto lg:ml-8 ${roundBtn}`}
          >
            <span
              className={`flex transition-transform duration-500 motion-reduce:transition-none ${
                theme === "dark" ? "rotate-180" : "rotate-0"
              }`}
            >
              <ThemeIcon theme={theme} />
            </span>
          </button>
        </nav>
      </header>

      {/* Outside the header so it covers everything, including the call button */}
      <MobileSidebar open={open} onClose={closeMenu} />
    </>
  );
};

export default Navbar;