import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import Banner1 from "../../../assets/Banner1.png";
import mblbanner from "../../../assets/mblbanner.png"
// Hanging wooden board picture (must be a transparent PNG). Save it in src/assets with this name.
import woodboard from "../../../assets/woordboard.png";
import { useAppDispatch, useAppSelector } from "../../../store/hooks";
import { getProfile } from "../../../store/heroSlice";
import { getAbout } from "../../../store/aboutSlice";

// Shared button styles so both layouts stay in sync
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090D]";

const primaryBtn = `rounded-full bg-white px-6 py-3 text-center text-sm font-medium text-[#09090D] transition hover:bg-white/90 ${focusRing}`;

const glassBtn = `rounded-full border border-white/20 bg-white/5 px-6 py-3 text-center text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/10 ${focusRing}`;

// ---------- Mobile: wooden board ----------

// Shown on the board until your About text loads (or if it can't load)
const FALLBACK_INTRO =
  "Hi, I'm a full stack developer. I build web apps with React, Next.js and Node.js, and I care about clean code and simple design.";

// Where the text and button sit on the board picture, as a share of the picture's size.
// The picture has 4 planks: the text is split over the top 3, the button goes on the bottom one.
// left/right keep the text between the two ropes.
// Change these numbers if you use a different picture.
const PLANK_AREAS: React.CSSProperties[] = [
  { top: "34%", bottom: "53%", left: "22%", right: "22%" },
  { top: "49%", bottom: "38%", left: "22%", right: "22%" },
  { top: "65%", bottom: "22%", left: "22%", right: "22%" },
];
const BUTTON_AREA: React.CSSProperties = { top: "81%", bottom: "7%", left: "22%", right: "22%" };

// The board falls from the top on its ropes, swings and settles.
// Then the text opens word by word, and the button comes last.
// Turned off for people who chose "reduce motion".
const WORDS_START = 2.1; // seconds after load, when the board has stopped swinging
const WORD_GAP = 0.05; // seconds between each word
const boardAnimation = `
@keyframes hero-board-fall {
  0%   { transform: translateY(-110%) rotate(0deg); }
  40%  { transform: translateY(4%) rotate(0deg); }
  50%  { transform: translateY(0) rotate(4deg); }
  63%  { transform: translateY(0) rotate(-3deg); }
  76%  { transform: translateY(0) rotate(1.8deg); }
  88%  { transform: translateY(0) rotate(-0.8deg); }
  100% { transform: translateY(0) rotate(0deg); }
}
@keyframes hero-word {
  from { opacity: 0; transform: translateY(10px); filter: blur(4px); }
  to   { opacity: 1; transform: translateY(0); filter: blur(0); }
}
@keyframes hero-board-btn {
  from { opacity: 0; transform: scale(0.92); }
  to   { opacity: 1; transform: scale(1); }
}
.hero-board {
  transform-origin: 50% 0%;
  animation: hero-board-fall 2s ease-out 0.2s both;
}
.hero-word {
  display: inline-block;
  animation: hero-word 0.5s ease-out both;
}
.hero-board-btn {
  animation: hero-board-btn 0.4s ease-out both;
}
@media (prefers-reduced-motion: reduce) {
  .hero-board, .hero-word, .hero-board-btn { animation: none; }
}
`;

const HeroBanner: React.FC = () => {
  const dispatch = useAppDispatch();
  const { profile } = useAppSelector((store) => store.hero);
  const { about } = useAppSelector((store) => store.about);

  useEffect(() => {
    dispatch(getProfile());
  }, [dispatch]);

  // The board text comes from your About page, so load it if it isn't loaded yet
  useEffect(() => {
    if (!about) dispatch(getAbout());
  }, [about, dispatch]);

  const name = profile?.name ?? "";
  // Joins only the parts that exist, so you never see a lone "&" while loading
  const subtitle = [profile?.role, profile?.tagline].filter(Boolean).join(" & ");
  const alt = name ? `Portrait of ${name}` : "Portrait";
  // First paragraph of your About intro
  const intro = about?.intro?.[0] || FALLBACK_INTRO;
  const words = intro.trim().split(/\s+/);
  // Split the words into 3 groups, one for each plank
  const perPlank = Math.ceil(words.length / PLANK_AREAS.length);
  const plankWords = PLANK_AREAS.map((_, p) => words.slice(p * perPlank, (p + 1) * perPlank));
  // The button shows up just after the last word
  const buttonDelay = WORDS_START + words.length * WORD_GAP + 0.2;

  return (
    <section className="relative isolate w-full overflow-hidden bg-[#09090D] font-[Inter,sans-serif]">
      {/* ---------- Mobile + tablet (below 1024px) ---------- */}
      <div className="relative h-svh min-h-[36rem] overflow-hidden lg:hidden">
        <style>{boardAnimation}</style>

        {/* Not shown, but tells screen readers and Google whose page this is */}
        <h1 className="sr-only">Hi, I'm {name}</h1>

        {/* Full screen background photo */}
        <img
          src={mblbanner}
          alt={alt}
          // Change this if your face isn't in the right place, e.g. object-[50%_20%]
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Wooden board hanging on its ropes from the top of the screen */}
        <div className="absolute inset-x-0 top-0 flex justify-center px-3">
          <div
            className="hero-board relative w-full max-w-md"
            style={{ filter: "drop-shadow(0 18px 22px rgba(0, 0, 0, 0.45))" }}
          >
            <img src={woodboard} alt="" draggable={false} className="block w-full select-none" />

            {/* Full sentence for screen readers. The animated words below are only visual. */}
            <p className="sr-only">{intro}</p>

            {/* Text split over the top three planks, opening word by word */}
            {plankWords.map((group, p) => (
              <div
                key={`${intro}-${p}`}
                aria-hidden="true"
                className="absolute flex items-center justify-center text-center"
                style={PLANK_AREAS[p]}
              >
                <p
                  className="text-[11.5px] font-semibold leading-[1.4] text-[#2b1709] min-[360px]:text-[13.5px] min-[360px]:leading-[1.45]"
                  style={{ textShadow: "0 1px 0 rgba(255, 235, 200, 0.6)" }}
                >
                  {group.map((word, i) => {
                    const n = p * perPlank + i; // position of this word in the whole text
                    return (
                      <React.Fragment key={i}>
                        {i > 0 && " "}
                        <span className="hero-word" style={{ animationDelay: `${WORDS_START + n * WORD_GAP}s` }}>
                          {word}
                        </span>
                      </React.Fragment>
                    );
                  })}
                </p>
              </div>
            ))}

            {/* Button on the bottom plank */}
            <div className="absolute flex items-center justify-center" style={BUTTON_AREA}>
              <a
                href="#resume"
                style={{ animationDelay: `${buttonDelay}s` }}
                className="hero-board-btn flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#3b2412] px-5 py-2.5 text-[14px] font-medium text-[#f6e7cf] shadow-md transition hover:bg-[#2a190c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b2412] focus-visible:ring-offset-2"
              >
                Download Resume
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-[18px] w-[18px]"
                  aria-hidden="true"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <path d="m7 10 5 5 5-5" />
                  <path d="M12 15V3" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- Desktop (1024px and up) ---------- */}
      <div className="relative hidden min-h-screen lg:flex">
        {/* Background portrait */}
        <img
          src={Banner1}
          alt={alt}
          className="absolute inset-0 h-full w-full object-cover object-[75%_20%]"
        />

        {/* Scrim: dark on the left for the text, clear on the right for the photo */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#09090D] via-[#09090D]/80 to-[#09090D]/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090D] via-transparent to-transparent" />

        {/* Content */}
        <div className="relative z-10 flex w-full max-w-3xl flex-col justify-center gap-6 px-16 xl:px-28">
          <h1 className="font-[Space_Grotesk,sans-serif] text-6xl font-semibold leading-[1.05] tracking-tight text-white xl:text-7xl">
            Hi, I'm {name}
          </h1>

          {subtitle && <p className="max-w-md text-xl text-white/70">{subtitle}</p>}

          <div className="mt-4 flex flex-wrap gap-4">
            <Link to="/project" className={primaryBtn}>
              View my work
            </Link>
            <a href="#resume" className={glassBtn}>
              Download Resume
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;