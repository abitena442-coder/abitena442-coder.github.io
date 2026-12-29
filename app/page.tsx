import { useState } from "react";
import {
  MapPin,
  Plus,
  Minus,
  Copy,
  Check,
  Code2,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import { Brand, ThemeToggle, NexMark } from "./shared";
import Showcase from "./showcase";
import { CaseStudy } from "./case-study";

const github = "https://github.com/abitena442-coder";

function Header() {
  const [menu, setMenu] = useState(false);
  return (
    <header className="pnav">
      <a href="#top" aria-label="Abi Tena home" className="home">
        <Brand />
      </a>
      <nav
        className={menu ? "shown" : ""}
        aria-label="Main"
        onClick={() => setMenu(false)}
      >
        <a href="#work">Work</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
      </nav>
      <div className="themeArea">
        <ThemeToggle />
        <button
          aria-expanded={menu}
          aria-label="Toggle menu"
          className="iconBtn hamburger"
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

const projects = [
  {
    name: "CDFPRO",
    area: "Trading platform",
    description:
      "Trader and broker dashboards with email verification and account controls. My work included recovering the codebase, checking the files and bringing them into version control.",
  },
  {
    name: "ABI Cyber AI",
    area: "Code review",
    description:
      "A local workspace for reviewing source code, recording suspected weaknesses and evaluating detection accuracy against known examples.",
  },
  {
    name: "ABI Commerce",
    area: "Store operations",
    description:
      "A workspace for Shopify catalog review, product previews and order preparation. The pilot keeps checkout separate from testing.",
  },
  {
    name: "ABI Quant",
    area: "Trading research",
    description:
      "A research environment for checking tick data and comparing strategies after spreads and fees. It records failed validation results alongside successful runs.",
  },
  {
    name: "ABI Jarvis",
    area: "Media tools",
    description:
      "A local workflow for planning videos and comparing how image and video models run on a laptop GPU.",
  },
];

function OtherProjects() {
  const [active, setActive] = useState(-1);
  return (
    <section className="others" aria-label="Other projects">
      <div className="indexRow">
        <h2>Other projects</h2>
        {projects.map(({ name }, i) => (
          <button
            key={name}
            aria-expanded={active === i}
            onClick={() => setActive(active === i ? -1 : i)}
          >
            {name}
            {active === i ? <Minus /> : <Plus />}
          </button>
        ))}
      </div>
      {active >= 0 && (
        <div className="indexInfo">
          <h3>{projects[active].area}</h3>
          <p>{projects[active].description}</p>
        </div>
      )}
    </section>
  );
}

function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(github);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Copy profile link", github);
    }
  };
  return (
    <section id="contact" className="pSection">
      <h2>Contact</h2>
      <div>
        <p className="lead">Find me on GitHub.</p>
        <div className="contactLine">
          <a
            className="lineLink"
            href={github}
            target="_blank"
            rel="noreferrer"
          >
            @abitena442-coder
          </a>
          <button
            className="iconBtn"
            title="Copy profile link"
            onClick={copy}
            aria-label={copied ? "Copied" : "Copy profile link"}
          >
            {copied ? <Check /> : <Copy />}
          </button>
          <span role="status">{copied ? "Copied" : ""}</span>
        </div>
      </div>
    </section>
  );
}

export default function Portfolio() {
  const [caseOpen, setCaseOpen] = useState(false);
  return (
    <main className="portfolio" id="top">
      <a className="skip" href="#work">
        Skip to work
      </a>
      <Header />
      <section className="hero" aria-labelledby="name">
        <div className="identity">
          <h1 id="name">Abi Tena</h1>
          <p className="role">Full-Stack Developer</p>
          <p className="location">
            <MapPin aria-hidden size={22} strokeWidth={1.7} /> Addis Ababa,
            Ethiopia
          </p>
        </div>
        <Showcase />
        <div className="spotlight" id="work">
          <h2>
            <NexMark />
            NEXORA
          </h2>
          <p>Booking, CRM, marketplace &amp; analytics</p>
          <div className="actionRow">
            <a className="primary" href="?view=nexora">
              View project <ExternalLink size={18} aria-hidden />
            </a>
            <button className="lineLink" onClick={() => setCaseOpen(true)}>
              Case study
            </button>
          </div>
        </div>
      </section>
      <OtherProjects />
      <section id="about" className="pSection">
        <h2>About</h2>
        <div>
          <p className="lead">
            I’m Abi, a developer in Addis Ababa. I build the screens people use
            and the systems that keep their data in sync.
          </p>
          <p className="bodyText">
            In Nexora, two small details matter to me. A photographer can’t be
            booked twice for the same hour. And if a print goes up in price, an
            old receipt still shows what the customer paid.
          </p>
          <div className="skills">
            <span>JavaScript &amp; TypeScript</span>
            <span>React</span>
            <span>Python</span>
            <span>SQL</span>
            <span>Node.js</span>
            <span>Linux</span>
          </div>
          <div className="actionRow">
            <a
              href={github + "/abitena442-coder.github.io"}
              className="secondary"
              target="_blank"
              rel="noreferrer"
            >
              <Code2 size={18} /> View source
            </a>
            <a href="?view=api-guide" className="lineLink">
              API guide
            </a>
          </div>
        </div>
      </section>
      <Contact />
      <footer>
        <span>© Abi Tena</span>
        <a href="#top">Back to top</a>
      </footer>
      {caseOpen && <CaseStudy onClose={() => setCaseOpen(false)} />}
    </main>
  );
}
