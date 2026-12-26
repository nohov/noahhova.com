import { createRoot } from "react-dom/client";
import { useEffect, useRef, useState } from "react";
import { Button } from "@ui-sdk/react/button";
import sculpture from "./assets/cobalt-engraving-1080x1512.png";
import sculptureAvif from "./assets/cobalt-engraving-1080x1512.avif";
import queens from "./assets/background-variants/queens-desktop.jpg";
import { Patent } from "./Patent.jsx";
import { bindPill } from "./pill.js";
import "./styles.css";

const currentView = () => ["#projects", "#patent"].includes(location.hash) ? location.hash.slice(1) : "home";
const colorText = text => Array.from(text, (letter, index) => <span className="color-cell" key={index}>{letter}</span>);

// Icon paths: Simple Icons (CC0). Email is a plain outline envelope.
const socials = [
  { name: "GitHub", href: "https://github.com/nohov", d: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" },
  { name: "X", href: "https://x.com/NoahHova", d: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/noahhova/", d: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" },
];

function EditionSwitch({ view }) {
  return (
    <nav id="top" ref={bindPill} className="editions" aria-label="Site edition">
      <Button render={<a href="#top" />} aria-label="Personal site" title="Personal site" aria-current={view === "patent" ? undefined : "page"}>
        <span aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M3 3l18 7-8 3-3 8Z" />
            <path d="M13 13l7 7" />
          </svg>
        </span>
      </Button>
      <Button render={<a href="#patent" />} aria-label="Patent" title="Patent" aria-current={view === "patent" ? "page" : undefined}>
        <span aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M14 3H6v18h13V8Z" />
            <path d="M14 3v5h5M9 12h7M9 16h7" />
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
  const copyRef = useRef(null);
  const onCopyKeyDown = event => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter") {
      event.preventDefault();
      const range = document.createRange();
      range.selectNodeContents(event.currentTarget);
      getSelection()?.removeAllRanges();
      getSelection()?.addRange(range);
    } else if (event.key === "Escape") {
      getSelection()?.removeAllRanges();
    }
  };

  useEffect(() => {
    const syncView = () => {
      setView(currentView());
    };
    addEventListener("hashchange", syncView);
    return () => removeEventListener("hashchange", syncView);
  }, []);

  useEffect(() => {
    const copy = copyRef.current;
    if (!copy) return;
    const image = new Image();
    image.src = queens;
    const paint = () => {
      if (!image.naturalWidth || !copy.isConnected) return;
      const box = copy.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(box.width);
      canvas.height = Math.ceil(box.height);
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) return;
      const scale = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
      context.drawImage(image, (canvas.width - image.naturalWidth * scale) / 2, (canvas.height - image.naturalHeight * scale) / 2, image.naturalWidth * scale, image.naturalHeight * scale);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      for (const cell of copy.querySelectorAll(".color-cell")) {
        const rect = cell.getBoundingClientRect();
        const x = Math.min(canvas.width - 1, Math.max(0, Math.floor(rect.left + rect.width / 2 - box.left)));
        const y = Math.min(canvas.height - 1, Math.floor(canvas.height * .67 + (rect.top + rect.height / 2 - box.top) * .33));
        const pixel = (y * canvas.width + x) * 4;
        let rgb = [pixels[pixel], pixels[pixel + 1], pixels[pixel + 2]].map(value => Math.round(value * .8));
        const luminance = () => rgb.reduce((sum, value, index) => sum + (value / 255 <= .04045 ? value / 255 / 12.92 : ((value / 255 + .055) / 1.055) ** 2.4) * [.2126, .7152, .0722][index], 0);
        while (luminance() > .18) rgb = rgb.map(value => Math.floor(value * .95));
        cell.style.setProperty("--sample", `rgb(${rgb.join(" ")})`);
      }
    };
    const observer = new ResizeObserver(paint);
    observer.observe(copy);
    image.decode().then(paint).catch(() => {});
    return () => {
      observer.disconnect();
    };
  }, [view]);

  // A tab picked halfway down a page should open at the top.
  const shownView = useRef(view);
  useEffect(() => {
    if (shownView.current !== view) scrollTo(0, 0);
    shownView.current = view;
  }, [view]);

  return <><EditionSwitch view={view} /><main>
    {view === "home" ? <section className="home" aria-labelledby="home-title">
      <div className="home-column">
        <h1 id="home-title">Hi, I'm Noah Hova</h1>
        <div className="copy-block" ref={copyRef}>
          <span id="copy-help" className="visually-hidden">Focus the list and press Enter to reveal Queens in its text. Press Escape to clear.</span>
          <ul className="intro" tabIndex="0" aria-describedby="copy-help" aria-keyshortcuts="Enter Escape" onKeyDown={onCopyKeyDown}>
            <li>{colorText("Founded ")}<a tabIndex="0" href="https://www.respeaktherapy.com/" target="_blank" rel="noreferrer">{colorText("Respeak")}</a></li>
            <li>{colorText("Traded equities in high school instead of paying attention (400k)")}</li>
            <li>{colorText("Built ")}<a tabIndex="0" href="https://stonybrookmaps.com/" target="_blank" rel="noreferrer">{colorText("Stony Brook Maps")}</a></li>
            <li>{colorText("Studying math at Stony Brook, from Queens")}</li>
          </ul>
        </div>
        <nav className="site-links" aria-label="Links">
          {socials.map(({ name, href, d }) => <a className="social" key={name} tabIndex="0" href={href} target="_blank" rel="noreferrer" aria-label={name} title={name}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg></a>)}
          <a className="social" tabIndex="0" href="mailto:me@noahhova.com" aria-label="Contact" title="Email"><svg viewBox="0 0 24 24" aria-hidden="true" className="outline"><rect x="2" y="4.5" width="20" height="15" rx="2" /><path d="m2.5 6 9.5 7 9.5-7" /></svg></a>
          <a tabIndex="0" href="#projects">Projects</a>
          <a tabIndex="0" href="https://noahhova.bearblog.dev/">Writing</a>
          <a tabIndex="0" href="/ai.html">AI profile</a>
        </nav>
      </div>
      <picture className="portrait-frame"><source srcSet={sculptureAvif} type="image/avif" /><img className="portrait" src={sculpture} width="1080" height="1512" alt="Cobalt halftone sculpture with a raised hand" /></picture>
    </section> : view === "patent" ? <Patent /> : <section className="projects" id="projects" aria-labelledby="projects-title">
      <h1 id="projects-title">Projects</h1>
      <article><h2>Deep-ML</h2><p>My own Python solutions to machine learning and math practice problems.</p><a tabIndex="0" href="https://github.com/nohov/deep-ml" target="_blank" rel="noreferrer">Deep-ML on GitHub</a></article>
      <article><h2>Smart door-chain release</h2><p>A printable servo mount and spool designed to release an existing door chain remotely. This prototype has not been physically fitted or security tested.</p><a tabIndex="0" href="https://github.com/nohov/smart-door-chain-release" target="_blank" rel="noreferrer">Door-chain prototype on GitHub</a></article>
      <article><h2>This website</h2><p>Source code for this personal website.</p><a tabIndex="0" href="https://github.com/nohov/noahhova.com" target="_blank" rel="noreferrer">Site source on GitHub</a></article>
      <article><h2>ScavScrap</h2><p>A guided electronics lesson using smart glasses is planned. A working relay streams camera frames to a laptop.</p><a tabIndex="0" href="https://github.com/nohov/Sightcuit" target="_blank" rel="noreferrer">ScavScrap on GitHub</a></article>
      <nav className="site-links" aria-label="Links"><a tabIndex="0" href="#top">Home</a><a tabIndex="0" href="mailto:me@noahhova.com">Contact</a><a tabIndex="0" href="/ai.html">AI profile</a><a tabIndex="0" href="https://github.com/nohov?tab=repositories" target="_blank" rel="noreferrer">All GitHub repositories</a></nav>
    </section>}
  </main></>;
}

createRoot(document.getElementById("root")).render(<App />);
