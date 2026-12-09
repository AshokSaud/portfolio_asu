import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import Banner1 from "../../../assets/Banner1.png";
import mblbanner from "../../../assets/mblbanner.png"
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

// Wood grain drawn in code (no image file needed): wavy grain lines plus fine fibres.
// "vertical" turns the grain up and down, for the posts.
function woodTexture(colors: [string, string, string], vertical = false) {
  const [dark, mid, light] = colors;
  const grain = vertical ? "0.018 0.0035" : "0.0035 0.018";
  const fibres = vertical ? "0.7 0.015" : "0.015 0.7";
  const stripes = vertical ? "x2='26' y2='0'" : "x2='0' y2='26'";
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='700'><defs>` +
    `<linearGradient id='g' gradientUnits='userSpaceOnUse' x1='0' y1='0' ${stripes} spreadMethod='repeat'>` +
    `<stop offset='0' stop-color='${dark}'/><stop offset='0.12' stop-color='${mid}'/>` +
    `<stop offset='0.5' stop-color='${light}'/><stop offset='0.88' stop-color='${mid}'/>` +
    `<stop offset='1' stop-color='${dark}'/></linearGradient>` +
    `<filter id='w' x='-10%' y='-10%' width='120%' height='120%'>` +
    `<feTurbulence type='fractalNoise' baseFrequency='${grain}' numOctaves='3' seed='5' result='t'/>` +
    `<feDisplacementMap in='SourceGraphic' in2='t' scale='70' xChannelSelector='R' yChannelSelector='G' result='d'/>` +
    `<feTurbulence type='fractalNoise' baseFrequency='${fibres}' numOctaves='2' seed='11' result='f'/>` +
    `<feColorMatrix in='f' type='matrix' values='0 0 0 0 0.36 0 0 0 0 0.2 0 0 0 0 0.08 -1.1 0 0 0 0.68' result='fib'/>` +
    `<feComposite in='fib' in2='d' operator='over'/></filter></defs>` +
    `<rect x='-60' y='-60' width='720' height='820' fill='url(#g)' filter='url(#w)'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const LIGHT_WOOD = woodTexture(["#b07a45", "#c48f59", "#d6a571"]); // the board
const DARK_WOOD = woodTexture(["#4a2a12", "#5e3519", "#744524"]); // frame
const POST_WOOD = woodTexture(["#4a2a12", "#5e3519", "#744524"], true); // posts

// Small metal nail heads in the corners of the board
const nail: React.CSSProperties = {
  background: "radial-gradient(circle at 35% 35%, #eeeeee, #6b6b6b 70%)",
  boxShadow: "0 1px 1px rgba(0, 0, 0, 0.4)",
};

// The board rises from the bottom, wobbles a little and settles.
// Then the text opens word by word, and the button comes last.
// Turned off for people who chose "reduce motion".
const WORDS_START = 1.6; // seconds after load, when the board has landed
const WORD_GAP = 0.05; // seconds between each word
const boardAnimation = `
@keyframes hero-board-rise {
  0%   { transform: translateY(110%) rotate(0deg); }
  50%  { transform: translateY(-3%) rotate(0deg); }
  62%  { transform: translateY(0) rotate(-3deg); }
  74%  { transform: translateY(0) rotate(2deg); }
  86%  { transform: translateY(0) rotate(-1deg); }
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
  transform-origin: 50% 100%;
  animation: hero-board-rise 1.6s ease-out 0.3s both;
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

        {/* Darker at the bottom so the board looks like it stands on the ground */}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />

        {/* Wooden board on two posts */}
        <div className="absolute inset-x-0 bottom-0 flex justify-center px-4">
          <div className="hero-board relative w-full max-w-md pb-[10svh]">
            {/* Posts, from behind the board down to the bottom of the screen */}
            <span
              className="absolute bottom-0 left-[18%] top-10 w-5 rounded-sm"
              style={{ backgroundImage: POST_WOOD, boxShadow: "inset -3px 0 0 rgba(0, 0, 0, 0.3)" }}
            />
            <span
              className="absolute bottom-0 right-[18%] top-10 w-5 rounded-sm"
              style={{ backgroundImage: POST_WOOD, boxShadow: "inset -3px 0 0 rgba(0, 0, 0, 0.3)" }}
            />

            {/* The board: dark wood frame */}
            <div
              className="relative rounded-xl p-2.5"
              style={{
                backgroundImage: DARK_WOOD,
                boxShadow:
                  "inset 0 2px 0 rgba(255, 255, 255, 0.18), inset 0 -3px 0 rgba(0, 0, 0, 0.35), 0 24px 40px rgba(0, 0, 0, 0.5)",
              }}
            >
              {/* Inside the frame: the wood panel with the text on top */}
              <div
                className="relative flex min-h-[min(34rem,72svh)] flex-col justify-center overflow-hidden rounded-md px-6 py-14 text-center"
                style={{
                  backgroundImage: LIGHT_WOOD,
                  boxShadow:
                    "inset 0 2px 3px rgba(0, 0, 0, 0.35), inset 0 -1px 0 rgba(255, 255, 255, 0.2)",
                }}
              >

                <span className="absolute left-2 top-2 h-3 w-3 rounded-full" style={nail} />
                <span className="absolute right-2 top-2 h-3 w-3 rounded-full" style={nail} />
                <span className="absolute bottom-2 left-2 h-3 w-3 rounded-full" style={nail} />
                <span className="absolute bottom-2 right-2 h-3 w-3 rounded-full" style={nail} />

                <div className="relative">
                  {/* Full sentence for screen readers. The animated words below are only visual. */}
                  <p className="sr-only">{intro}</p>
                  <p
                    key={intro}
                    aria-hidden="true"
                    className="text-[18px] font-medium leading-[1.75] text-[#2e1a0c]"
                    style={{ textShadow: "0 1px 0 rgba(255, 255, 255, 0.35)" }}
                  >
                    {words.map((word, i) => (
                      <React.Fragment key={i}>
                        {i > 0 && " "}
                        <span className="hero-word" style={{ animationDelay: `${WORDS_START + i * WORD_GAP}s` }}>
                          {word}
                        </span>
                      </React.Fragment>
                    ))}
                  </p>

                  <a
                    href="#resume"
                    style={{ animationDelay: `${buttonDelay}s` }}
                    className="hero-board-btn mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-[#3b2412] px-5 py-3.5 text-[15px] font-medium text-[#f6e7cf] shadow-md transition hover:bg-[#2a190c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b2412] focus-visible:ring-offset-2 focus-visible:ring-offset-[#c48f59]"
                  >
                    Download Resume
                    {/* Download icon */}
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