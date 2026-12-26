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

// Icon paths: Tabler Icons (MIT), as used by It's Hover. The LinkedIn letters are redrawn.
const socials = [
  { name: "GitHub", href: "https://github.com/nohov", paths: ["M9 19c-4.3 1.4 -4.3 -2.5 -6 -3m12 5v-3.5c0 -1 .1 -1.4 -.5 -2c2.8 -.3 5.5 -1.4 5.5 -6a4.6 4.6 0 0 0 -1.3 -3.2a4.2 4.2 0 0 0 -.1 -3.2s-1.1 -.3 -3.5 1.3a12.3 12.3 0 0 0 -6.2 0c-2.4 -1.6 -3.5 -1.3 -3.5 -1.3a4.2 4.2 0 0 0 -.1 3.2a4.6 4.6 0 0 0 -1.3 3.2c0 4.6 2.7 5.7 5.5 6c-.6 .6 -.6 1.2 -.5 2v3.5"] },
  { name: "X", href: "https://x.com/NoahHova", paths: ["M4 4l11.733 16h4.267l-11.733 -16l-4.267 0", "M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772"] },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/noahhova/", paths: ["M3 7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z", "M7.5 11v6", "M11.5 17v-6", "M11.5 13.5a2.5 2.5 0 0 1 5 0V17"], dot: true },
  { name: "Contact", href: "mailto:me@noahhova.com", paths: ["M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10", "M3 7l9 6l9 -6"] },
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
            <li>{colorText("Based in NYC")}</li>
          </ul>
        </div>
        <nav className="site-links" aria-label="Links">
          <a tabIndex="0" href="#projects">Projects</a>
          <a tabIndex="0" href="https://noahhova.bearblog.dev/">Writing</a>
          <a tabIndex="0" href="/ai.html">AI profile</a>
          <div className="socials">
            {socials.map(({ name, href, paths, dot }) => <a className="social" key={name} tabIndex="0" href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" aria-label={name} title={name}>
              <svg viewBox="0 0 24 24" aria-hidden="true">{paths.map(d => <path key={d} pathLength="1" d={d} />)}{dot && <circle cx="7.5" cy="7.5" r="1.4" />}</svg>
            </a>)}
          </div>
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
