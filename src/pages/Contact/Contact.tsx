// import { useEffect, useState } from "react";
// import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
// import { Check, Copy, MapPin, Phone, Send } from "lucide-react";
// import { SiGithub, SiInstagram } from "react-icons/si";
// import Navbar from "../../Global/components/Navbar";
// import { useAppDispatch, useAppSelector } from "../../store/hooks";
// import { createContacts } from "../../store/contactSlice";
// import { Status } from "../../Global/types/types";
// import { Link } from "react-router-dom";


// const EMAIL = "aaloksaud99@gmail.com";
// const PHONE_DISPLAY = "+977 9804287060";
// const PHONE_LINK = "+9779804287060";
// const LOCATION = "Kathmandu, Nepal";
// const STATUS = "Open to trainee and junior developer roles";


// function LinkedinIcon({ size = 18, className = "" }: { size?: number; className?: string }) {
//   return (
//     <svg
//       width={size}
//       height={size}
//       viewBox="0 0 24 24"
//       fill="currentColor"
//       aria-hidden="true"
//       className={className}
//     >
//       <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.71h.05c.53-.95 1.83-1.96 3.77-1.96 4.03 0 4.78 2.5 4.78 5.76V21h-4v-5.6c0-1.34-.03-3.06-1.9-3.06-1.9 0-2.2 1.46-2.2 2.96V21h-4V9Z" />
//     </svg>
//   );
// }

// const socialLinks = [
//   { name: "GitHub", handle: "@AshokSaud", href: "https://github.com/AshokSaud", icon: SiGithub, color: "#FFFFFF" },
//   { name: "LinkedIn", handle: "@ashoksaudnp", href: "https://linkedin.com/in/ashoksaudnp", icon: LinkedinIcon, color: "#0A66C2" },
//   { name: "Instagram", handle: "@ashok_saud_9", href: "https://instagram.com/ashok_saud_9", icon: SiInstagram, color: "#E4405F" },
// ];

// const ease = [0.22, 1, 0.36, 1] as const;

// const emptyForm = { name: "", email: "", subject: "", message: "" };
// const emailRegex = /^\S+@\S+\.\S+$/;

// /* Simple panel wrapper */
// function Panel({
//   children,
//   className = "",
//   delay = 0,
// }: {
//   children: React.ReactNode;
//   className?: string;
//   delay?: number;
// }) {
//   const reduce = useReducedMotion();

//   return (
//     <motion.div
//       initial={reduce ? false : { opacity: 0, y: 28 }}
//       animate={{ opacity: 1, y: 0 }}
//       transition={{ duration: 0.7, delay, ease }}
//       className={className}
//     >
//       <div className="relative h-full overflow-hidden rounded-[28px] border border-white/[0.08] bg-white/[0.02] p-6 sm:p-8">
//         {children}
//       </div>
//     </motion.div>
//   );
// }

// export default function ContactPage() {
//   const reduce = useReducedMotion();
//   const dispatch = useAppDispatch();
//   const { status: sendStatus } = useAppSelector((state) => state.contact);

//   const [copied, setCopied] = useState(false);
//   const [form, setForm] = useState(emptyForm);
//   // idle: nothing yet | error: form not filled right | sending: waiting for backend | done: backend answered
//   const [phase, setPhase] = useState<"idle" | "error" | "sending" | "done">("idle");
//   const [errorText, setErrorText] = useState("");

//   const isSending = phase === "sending";
//   const isSent = phase === "done" && sendStatus === Status.SUCCESS;
//   const isFailed = phase === "done" && sendStatus === Status.ERROR;


//   useEffect(() => {
//     if (isSent) setForm(emptyForm);
//   }, [isSent]);

//   async function copyEmail() {
//     try {
//       await navigator.clipboard.writeText(EMAIL);
//       setCopied(true);
//       setTimeout(() => setCopied(false), 2000);
//     } catch {
//       window.location.href = `mailto:${EMAIL}`;
//     }
//   }

//   function update(field: keyof typeof form) {
//     return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
//       setForm((f) => ({ ...f, [field]: e.target.value }));
//       if (phase === "error" || phase === "done") setPhase("idle");
//     };
//   }

//   async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
//     e.preventDefault();
//     if (isSending) return;

//     if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
//       setErrorText("Fill in your name, email, subject and message.");
//       setPhase("error");
//       return;
//     }
//     if (!emailRegex.test(form.email.trim())) {
//       setErrorText("Please enter a valid email.");
//       setPhase("error");
//       return;
//     }

//     setPhase("sending");

//     // frontend names -> backend names
//     await dispatch(
//       createContacts({
//         myName: form.name.trim(),
//         email: form.email.trim(),
//         subject: form.subject.trim(),
//         description: form.message.trim(),
//       })
//     );

//     setPhase("done");
//   }

//   const inputClass =
//     "w-full rounded-2xl border border-white/[0.08] bg-white/[0.02] px-4 py-3.5 text-sm text-white outline-none transition-colors duration-300 placeholder:text-neutral-600 hover:border-white/15 focus:border-white/30 focus:bg-white/[0.04] disabled:opacity-60";

//   return (
//     <>
//       <Navbar />
//       <main className="relative min-h-screen overflow-hidden bg-[#08070C] px-5 pb-24 pt-28 text-white sm:px-8">

//         <div className="relative mx-auto max-w-7xl">
//           {/* Heading */}
//           <motion.header
//             initial={reduce ? false : { opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.7, ease }}
//             className="mb-8 max-w-2xl"
//           >
//             <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">Contact</h1>
//             <p className="mt-3 text-base leading-relaxed text-neutral-400">
//               Have a job opening, a project or a question? Send me a message and I will get back to you.
//             </p>
//           </motion.header>

//           {/* Big email: the main thing on the page */}
//           <motion.button
//             type="button"
//             onClick={copyEmail}
//             initial={reduce ? false : { opacity: 0, y: 24 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ duration: 0.7, delay: 0.1, ease }}
//             className="group mb-5 flex w-full flex-col gap-3 rounded-[28px] border border-white/[0.08] bg-white/[0.02] p-5 text-left transition-colors duration-300 hover:border-white/20 hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-5"
//             aria-label={`Copy email address ${EMAIL}`}
//           >
//             <div className="min-w-0">
//               <p className="text-sm text-neutral-500">The fastest way to reach me</p>
//               <p className="mt-1 break-all text-lg font-semibold tracking-tight text-neutral-200 transition-colors duration-300 group-hover:text-white sm:text-2xl">
//                 {EMAIL}
//               </p>
//             </div>

//             <span className="flex h-10 shrink-0 items-center gap-2 self-start rounded-full border border-white/10 bg-white/[0.04] px-5 text-sm font-medium text-neutral-300 transition-colors group-hover:bg-white group-hover:text-black sm:self-center">
//               <AnimatePresence mode="wait" initial={false}>
//                 {copied ? (
//                   <motion.span
//                     key="copied"
//                     initial={{ opacity: 0, y: 6 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     exit={{ opacity: 0, y: -6 }}
//                     className="flex items-center gap-2"
//                   >
//                     <Check size={16} style={{ color: "#22C55E" }} /> Copied
//                   </motion.span>
//                 ) : (
//                   <motion.span
//                     key="copy"
//                     initial={{ opacity: 0, y: 6 }}
//                     animate={{ opacity: 1, y: 0 }}
//                     exit={{ opacity: 0, y: -6 }}
//                     className="flex items-center gap-2"
//                   >
//                     <Copy size={16} style={{ color: "#61DAFB" }} /> Copy email
//                   </motion.span>
//                 )}
//               </AnimatePresence>
//             </span>
//           </motion.button>

//           {/* Bento grid */}
//           <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
//             {/* Form */}
//             <Panel className="lg:col-span-3 lg:row-span-3" delay={0.2}>
//               <h2 className="text-lg font-semibold text-white sm:text-xl">Send a message</h2>
//               <p className="mt-2 text-sm text-neutral-400">
//                 Drop a message here and it lands straight in my inbox. I usually reply within a day.
//               </p>

//               <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
//                 <div className="grid gap-5 sm:grid-cols-2">
//                   <div>
//                     <label htmlFor="name" className="mb-2 block text-sm text-neutral-400">
//                       Name
//                     </label>
//                     <input id="name" type="text" value={form.name} onChange={update("name")} placeholder="Your name" disabled={isSending} className={inputClass} />
//                   </div>
//                   <div>
//                     <label htmlFor="email" className="mb-2 block text-sm text-neutral-400">
//                       Email
//                     </label>
//                     <input id="email" type="email" value={form.email} onChange={update("email")} placeholder="you@example.com" disabled={isSending} className={inputClass} />
//                   </div>
//                 </div>

//                 <div>
//                   <label htmlFor="subject" className="mb-2 block text-sm text-neutral-400">
//                     Subject
//                   </label>
//                   <input id="subject" type="text" value={form.subject} onChange={update("subject")} placeholder="Job offer, project, or just hello" disabled={isSending} className={inputClass} />
//                 </div>

//                 <div>
//                   <label htmlFor="message" className="mb-2 block text-sm text-neutral-400">
//                     Message
//                   </label>
//                   <textarea
//                     id="message"
//                     rows={7}
//                     value={form.message}
//                     onChange={update("message")}
//                     placeholder="What would you like to talk about?"
//                     disabled={isSending}
//                     className={`${inputClass} resize-none`}
//                   />
//                 </div>

//                 <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
//                   <p className="min-h-[20px] text-sm" aria-live="polite">
//                     {phase === "error" && <span className="text-red-400">{errorText}</span>}
//                     {isSent && <span className="text-green-400">Message sent. I'll get back to you soon.</span>}
//                     {isFailed && <span className="text-red-400">Something went wrong. Please email me directly.</span>}
//                   </p>

//                   <motion.button
//                     type="submit"
//                     disabled={isSending}
//                     whileTap={reduce || isSending ? undefined : { scale: 0.97 }}
//                     className="group flex items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-black transition-colors hover:bg-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08070C] disabled:cursor-not-allowed disabled:opacity-60"
//                   >
//                     {isSending ? "Sending..." : "Send message"}
//                     <Send size={16} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
//                   </motion.button>
//                 </div>
//               </form>
//             </Panel>

//             {/* Availability */}
//             <Panel className="lg:col-span-2" delay={0.3}>
//               <div className="flex items-center gap-3">
//                 <span className="relative flex h-3 w-3">
//                   {!reduce && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-60" />}
//                   <span className="relative inline-flex h-3 w-3 rounded-full bg-green-500" />
//                 </span>
//                 <p className="text-sm text-neutral-400">Available now</p>
//               </div>
//               <p className="mt-3 text-lg font-medium leading-snug text-white">{STATUS}</p>
//             </Panel>

//             {/* Phone and location */}
//             <Panel className="lg:col-span-2" delay={0.4}>
//               <div className="space-y-5">
//                 <Link to={`tel:${PHONE_LINK}`}
//                   className="group flex items-center gap-4 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
//                 >
//                   <span
//                     className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition-colors"
//                     style={{ color: "#22C55E", borderColor: "#22C55E2E", backgroundColor: "#22C55E12" }}
//                   >
//                     <Phone size={18} />
//                   </span>
//                   <span>
//                     <span className="block text-sm text-neutral-500">Phone</span>
//                     <span className="block text-base text-neutral-200 transition-colors group-hover:text-white">{PHONE_DISPLAY}</span>
//                   </span>
//                 </Link>

//                 <div className="flex items-center gap-4">
//                   <span
//                     className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border"
//                     style={{ color: "#F97066", borderColor: "#F970662E", backgroundColor: "#F9706612" }}
//                   >
//                     <MapPin size={18} />
//                   </span>
//                   <span>
//                     <span className="block text-sm text-neutral-500">Location</span>
//                     <span className="block text-base text-neutral-200">{LOCATION}</span>
//                   </span>
//                 </div>
//               </div>
//             </Panel>

//             {/* Socials */}
//             <Panel className="lg:col-span-2" delay={0.5}>
//               <p className="mb-4 text-sm text-neutral-500">Find me online</p>
//               <ul className="space-y-3">
//                 {socialLinks.map((social) => {
//                   const Icon = social.icon;
//                   return (
//                     <li key={social.name}>
//                       <Link to={social.href}
//                         target="_blank"
//                         rel="noopener noreferrer"
//                         className="group flex items-center justify-between rounded-2xl border border-white/[0.08] bg-white/[0.02] px-4 py-3 transition-colors duration-300 hover:border-white/20 hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
//                       >
//                         <span className="flex items-center gap-3">
//                           <span
//                             className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
//                             style={{
//                               color: social.color,
//                               borderColor: `${social.color}2E`,
//                               backgroundColor: `${social.color}12`,
//                             }}
//                           >
//                             <Icon size={18} className="text-lg" />
//                           </span>
//                           <span className="text-sm font-medium text-neutral-300 group-hover:text-white">{social.name}</span>
//                         </span>
//                         <span className="text-sm text-neutral-500">{social.handle}</span>
//                       </Link>
//                     </li>
//                   );
//                 })}
//               </ul>
//             </Panel>
//           </div>
//         </div>
//       </main>
//     </>
//   );
// }


import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Copy, MapPin, Phone, Send } from "lucide-react";
import { SiGithub, SiInstagram } from "react-icons/si";
import Navbar from "../../Global/components/Navbar";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { createContacts } from "../../store/contactSlice";
import { Status } from "../../Global/types/types";
import { Link } from "react-router-dom";


const EMAIL = "aaloksaud99@gmail.com";
const PHONE_DISPLAY = "+977 9804287060";
const PHONE_LINK = "+9779804287060";
const LOCATION = "Kathmandu, Nepal";
const STATUS = "Open to trainee and junior developer roles";


function LinkedinIcon({ size = 18, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.71h.05c.53-.95 1.83-1.96 3.77-1.96 4.03 0 4.78 2.5 4.78 5.76V21h-4v-5.6c0-1.34-.03-3.06-1.9-3.06-1.9 0-2.2 1.46-2.2 2.96V21h-4V9Z" />
    </svg>
  );
}

const socialLinks = [
  { name: "GitHub", handle: "@AshokSaud", href: "https://github.com/AshokSaud", icon: SiGithub, color: "#8B949E" },
  { name: "LinkedIn", handle: "@ashoksaudnp", href: "https://linkedin.com/in/ashoksaudnp", icon: LinkedinIcon, color: "#0A66C2" },
  { name: "Instagram", handle: "@ashok_saud_9", href: "https://instagram.com/ashok_saud_9", icon: SiInstagram, color: "#E4405F" },
];

const ease = [0.22, 1, 0.36, 1] as const;

const emptyForm = { name: "", email: "", subject: "", message: "" };
const emailRegex = /^\S+@\S+\.\S+$/;

/* Simple panel wrapper */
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
      initial={reduce ? false : { opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease }}
      className={className}
    >
      <div className="relative h-full overflow-hidden rounded-[28px] border border-ink/[0.08] bg-ink/[0.02] p-6 sm:p-8">
        {children}
      </div>
    </motion.div>
  );
}

export default function ContactPage() {
  const reduce = useReducedMotion();
  const dispatch = useAppDispatch();
  const { status: sendStatus } = useAppSelector((state) => state.contact);

  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState(emptyForm);
  // idle: nothing yet | error: form not filled right | sending: waiting for backend | done: backend answered
  const [phase, setPhase] = useState<"idle" | "error" | "sending" | "done">("idle");
  const [errorText, setErrorText] = useState("");

  const isSending = phase === "sending";
  const isSent = phase === "done" && sendStatus === Status.SUCCESS;
  const isFailed = phase === "done" && sendStatus === Status.ERROR;


  useEffect(() => {
    if (isSent) setForm(emptyForm);
  }, [isSent]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  }

  function update(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((f) => ({ ...f, [field]: e.target.value }));
      if (phase === "error" || phase === "done") setPhase("idle");
    };
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSending) return;

    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      setErrorText("Fill in your name, email, subject and message.");
      setPhase("error");
      return;
    }
    if (!emailRegex.test(form.email.trim())) {
      setErrorText("Please enter a valid email.");
      setPhase("error");
      return;
    }

    setPhase("sending");

    // frontend names -> backend names
    await dispatch(
      createContacts({
        myName: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        description: form.message.trim(),
      })
    );

    setPhase("done");
  }

  const inputClass =
    "w-full rounded-2xl border border-ink/[0.08] bg-ink/[0.02] px-4 py-3.5 text-sm text-ink outline-none transition-colors duration-300 placeholder:text-neutral-400 hover:border-ink/15 focus:border-ink/30 focus:bg-ink/[0.04] disabled:opacity-60 dark:placeholder:text-neutral-600";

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
            <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Contact</h1>
            <p className="mt-3 text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
              Have a job opening, a project or a question? Send me a message and I will get back to you.
            </p>
          </motion.header>

          {/* Big email: the main thing on the page */}
          <motion.button
            type="button"
            onClick={copyEmail}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease }}
            className="group mb-5 flex w-full flex-col gap-3 rounded-[28px] border border-ink/[0.08] bg-ink/[0.02] p-5 text-left transition-colors duration-300 hover:border-ink/20 hover:bg-ink/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/60 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-5"
            aria-label={`Copy email address ${EMAIL}`}
          >
            <div className="min-w-0">
              <p className="text-sm text-neutral-500">The fastest way to reach me</p>
              <p className="mt-1 break-all text-lg font-semibold tracking-tight text-neutral-800 transition-colors duration-300 group-hover:text-ink dark:text-neutral-200 sm:text-2xl">
                {EMAIL}
              </p>
            </div>

            <span className="flex h-10 shrink-0 items-center gap-2 self-start rounded-full border border-ink/10 bg-ink/[0.04] px-5 text-sm font-medium text-neutral-700 transition-colors group-hover:bg-ink group-hover:text-page dark:text-neutral-300 sm:self-center">
              <AnimatePresence mode="wait" initial={false}>
                {copied ? (
                  <motion.span
                    key="copied"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="flex items-center gap-2"
                  >
                    <Check size={16} className="text-green-600 dark:text-green-500" /> Copied
                  </motion.span>
                ) : (
                  <motion.span
                    key="copy"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="flex items-center gap-2"
                  >
                    <Copy size={16} className="text-sky-600 dark:text-[#61DAFB]" /> Copy email
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </motion.button>

          {/* Bento grid */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
            {/* Form */}
            <Panel className="lg:col-span-3 lg:row-span-3" delay={0.2}>
              <h2 className="text-lg font-semibold text-ink sm:text-xl">Send a message</h2>
              <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                Drop a message here and it lands straight in my inbox. I usually reply within a day.
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="mb-2 block text-sm text-neutral-600 dark:text-neutral-400">
                      Name
                    </label>
                    <input id="name" type="text" value={form.name} onChange={update("name")} placeholder="Your name" disabled={isSending} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="email" className="mb-2 block text-sm text-neutral-600 dark:text-neutral-400">
                      Email
                    </label>
                    <input id="email" type="email" value={form.email} onChange={update("email")} placeholder="you@example.com" disabled={isSending} className={inputClass} />
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className="mb-2 block text-sm text-neutral-600 dark:text-neutral-400">
                    Subject
                  </label>
                  <input id="subject" type="text" value={form.subject} onChange={update("subject")} placeholder="Job offer, project, or just hello" disabled={isSending} className={inputClass} />
                </div>

                <div>
                  <label htmlFor="message" className="mb-2 block text-sm text-neutral-600 dark:text-neutral-400">
                    Message
                  </label>
                  <textarea
                    id="message"
                    rows={7}
                    value={form.message}
                    onChange={update("message")}
                    placeholder="What would you like to talk about?"
                    disabled={isSending}
                    className={`${inputClass} resize-none`}
                  />
                </div>

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="min-h-[20px] text-sm" aria-live="polite">
                    {phase === "error" && <span className="text-red-600 dark:text-red-400">{errorText}</span>}
                    {isSent && <span className="text-green-600 dark:text-green-400">Message sent. I'll get back to you soon.</span>}
                    {isFailed && <span className="text-red-600 dark:text-red-400">Something went wrong. Please email me directly.</span>}
                  </p>

                  <motion.button
                    type="submit"
                    disabled={isSending}
                    whileTap={reduce || isSending ? undefined : { scale: 0.97 }}
                    className="group flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-semibold text-page transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/60 focus-visible:ring-offset-2 focus-visible:ring-offset-page disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSending ? "Sending..." : "Send message"}
                    <Send size={16} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </motion.button>
                </div>
              </form>
            </Panel>

            {/* Availability */}
            <Panel className="lg:col-span-2" delay={0.3}>
              <div className="flex items-center gap-3">
                <span className="relative flex h-3 w-3">
                  {!reduce && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-60" />}
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-green-500" />
                </span>
                <p className="text-sm text-neutral-600 dark:text-neutral-400">Available now</p>
              </div>
              <p className="mt-3 text-lg font-medium leading-snug text-ink">{STATUS}</p>
            </Panel>

            {/* Phone and location */}
            <Panel className="lg:col-span-2" delay={0.4}>
              <div className="space-y-5">
                <Link to={`tel:${PHONE_LINK}`}
                  className="group flex items-center gap-4 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/60"
                >
                  <span
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition-colors"
                    style={{ color: "#22C55E", borderColor: "#22C55E2E", backgroundColor: "#22C55E12" }}
                  >
                    <Phone size={18} />
                  </span>
                  <span>
                    <span className="block text-sm text-neutral-500">Phone</span>
                    <span className="block text-base text-neutral-800 transition-colors group-hover:text-ink dark:text-neutral-200">{PHONE_DISPLAY}</span>
                  </span>
                </Link>

                <div className="flex items-center gap-4">
                  <span
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border"
                    style={{ color: "#F97066", borderColor: "#F970662E", backgroundColor: "#F9706612" }}
                  >
                    <MapPin size={18} />
                  </span>
                  <span>
                    <span className="block text-sm text-neutral-500">Location</span>
                    <span className="block text-base text-neutral-800 dark:text-neutral-200">{LOCATION}</span>
                  </span>
                </div>
              </div>
            </Panel>

            {/* Socials */}
            <Panel className="lg:col-span-2" delay={0.5}>
              <p className="mb-4 text-sm text-neutral-500">Find me online</p>
              <ul className="space-y-3">
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  return (
                    <li key={social.name}>
                      <Link to={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center justify-between rounded-2xl border border-ink/[0.08] bg-ink/[0.02] px-4 py-3 transition-colors duration-300 hover:border-ink/20 hover:bg-ink/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink/60"
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
                            style={{
                              color: social.color,
                              borderColor: `${social.color}2E`,
                              backgroundColor: `${social.color}12`,
                            }}
                          >
                            <Icon size={18} className="text-lg" />
                          </span>
                          <span className="text-sm font-medium text-neutral-700 group-hover:text-ink dark:text-neutral-300">{social.name}</span>
                        </span>
                        <span className="text-sm text-neutral-500">{social.handle}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Panel>
          </div>
        </div>
      </main>
    </>
  );
}