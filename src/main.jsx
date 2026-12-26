import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { Button } from "@ui-sdk/react/button";
import sculpture from "./assets/cobalt-engraving-1080x1512.png";
import sculptureAvif from "./assets/cobalt-engraving-1080x1512.avif";
import "./styles.css";

const currentView = () => location.hash === "#projects" ? "projects" : "home";

// Claims come from public sources only: a public repo, its description, or a live site.
const projects = [
  { name: "Stony Brook Maps", status: "Live", text: "An illustrated, interactive map of the Stony Brook campus.", href: "https://stonybrookmaps.com", link: "Visit", label: "Stony Brook Maps site" },
  { name: "Praeceler", status: "Result", text: "Serving research for Muse Spark Open. An SGLang patch scored 1.0215× stock on eight H200 GPUs, with 4.28% higher throughput at 32 concurrent users." },
  { name: "Locatio", status: "Dataset", text: "Winning hackathon projects from 22 public sources, ranked by how unlike the winners of other hackathons they are.", href: "https://github.com/nohov/Locatio", link: "GitHub", label: "Locatio on GitHub" },
  { name: "ScavScrap", status: "Prototype", text: "A guided electronics lesson using smart glasses is planned. A working relay streams camera frames to a laptop.", href: "https://github.com/nohov/Sightcuit", link: "GitHub", label: "ScavScrap on GitHub" },
  { name: "Smart door-chain release", status: "Prototype", text: "A printable servo mount and spool designed to release an existing door chain remotely. This prototype has not been physically fitted or security tested.", href: "https://github.com/nohov/smart-door-chain-release", link: "GitHub", label: "Door-chain prototype on GitHub" },
  { name: "Deep-ML", status: "Practice", text: "My own Python solutions to machine learning and math practice problems.", href: "https://github.com/nohov/deep-ml", link: "GitHub", label: "Deep-ML on GitHub" },
  { name: "This website", status: "Source", text: "Source code for this personal website.", href: "https://github.com/nohov/noahhova.com", link: "GitHub", label: "Site source on GitHub" },
];

// Icon paths: Simple Icons (CC0). Email is a plain outline envelope.
const socials = [
  { name: "GitHub", href: "https://github.com/nohov", d: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" },
  { name: "X", href: "https://x.com/NoahHova", d: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/noahhova/", d: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" },
];

const email = "me@noahhova.com";
const respeak = "https://www.respeaktherapy.com";

const philosophy = <>I think AI may eventually do most of our work better than we can. That leaves an older question: what makes a life good when ability is no longer rare? <a href="https://aristotle.johnhboyer.com/EN/book/1/" target="_blank" rel="noreferrer">Aristotle</a> located the good life in virtuous activity; <a href="https://texts.stoameditation.com/read/meditations/8/59" target="_blank" rel="noreferrer">Marcus Aurelius</a> wrote that we exist for one another. I suspect helping someone matters for more than the result. If a machine can do the job better, what are we still doing for each other?</>;

function CopyEmail({ children }) {
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (message !== "Copied") return;
    const timer = setTimeout(() => setMessage(""), 1500);
    return () => clearTimeout(timer);
  }, [message]);

  // If the browser blocks copying, show the address so it can be selected by hand.
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setMessage("Copied");
    } catch {
      setMessage(email);
    }
  };

  return <span className="copy-email">
    <button type="button" onClick={copy} aria-label="Copy email address" title={`Copy ${email}`}>{children}</button>
    <span className="copy-message" role="status">{message}</span>
  </span>;
}

function EditionSwitch() {
  return (
    <nav id="top" className="editions" aria-label="Site edition">
      <Button render={<a href="#top" />} aria-label="Personal site" title="Personal site" aria-current="page">
        <span aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M3 3l18 7-8 3-3 8Z" />
            <path d="M13 13l7 7" />
          </svg>
        </span>
      </Button>
      <Button render={<a href="/ai.html" />} aria-label="Agent profile" title="Agent profile">
        <span aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <rect x="4" y="7" width="16" height="13" rx="3" />
            <path d="M12 7V3H9M2 12v3m20-3v3M9 12v3m6-3v3" />
          </svg>
        </span>
      </Button>
    </nav>
  );
}

function App() {
  const [view, setView] = useState(currentView);

  useEffect(() => {
    const syncView = () => setView(currentView());
    addEventListener("hashchange", syncView);
    return () => removeEventListener("hashchange", syncView);
  }, []);

  return <main>
    {view === "home" ? <section className="home" aria-labelledby="home-title">
      <div className="home-column">
        <h1 id="home-title">Noah Hova</h1>
        <nav className="site-links" aria-label="Links">
          <a href="#projects">Projects</a>
          <a href="/ai.html">AI profile</a>
          <span className="social-icons">
            {socials.map(({ name, href, d }) => <a key={name} href={href} target="_blank" rel="noreferrer" aria-label={name} title={name}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg></a>)}
            <CopyEmail><svg viewBox="0 0 24 24" aria-hidden="true" className="outline"><rect x="2" y="4.5" width="20" height="15" rx="2" /><path d="m2.5 6 9.5 7 9.5-7" /></svg></CopyEmail>
          </span>
        </nav>
        <div className="copy-block">
          <ul className="intro">
            <li>Founded <a href={respeak} target="_blank" rel="noreferrer">Respeak</a></li>
            <li>Traded equities in high school instead of paying attention (400k)</li>
            <li>Built <a href="https://stonybrookmaps.com" target="_blank" rel="noreferrer">Stony Brook Maps</a></li>
            <li>Studying math at Stony Brook, from Queens</li>
          </ul>
          <p className="bio">{philosophy}</p>
        </div>
      </div>
      <picture className="portrait-frame"><source srcSet={sculptureAvif} type="image/avif" /><img className="portrait" src={sculpture} width="1080" height="1512" alt="Cobalt halftone sculpture with a raised hand" /></picture>
    </section> : <section className="projects" id="projects" aria-labelledby="projects-title">
      <h1 id="projects-title">Projects</h1>
      {projects.map(project => <article key={project.name}>
        <h2>{project.name}<span className="status">{project.status}</span></h2>
        <p>{project.text}</p>
        {project.href && <a href={project.href} target="_blank" rel="noreferrer" aria-label={project.label}>{project.link}</a>}
      </article>)}
      <nav className="site-links" aria-label="Links"><a href="#top">Home</a><CopyEmail>Copy email</CopyEmail><a href="/ai.html">AI profile</a><a href="https://github.com/nohov?tab=repositories" target="_blank" rel="noreferrer">All GitHub repositories</a></nav>
    </section>}
  </main>;
}

createRoot(document.getElementById("root")).render(
  <>
    <EditionSwitch />
    <App />
  </>
);
