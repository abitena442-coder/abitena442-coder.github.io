"use client";
import Showcase from "./showcase";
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
  Layers3,
  CalendarDays,
  UsersRound,
  ShoppingBag,
  ChartSpline,
} from "lucide-react";
import { Brand, ThemeToggle, NexMark, Modal } from "./shared";

const github = "https://github.com/abitena442-coder";
const other = [
  [
    "CDFPRO",
    "Trading platform",
    "Trader and broker dashboards with email verification and account controls. My work included recovering the codebase, checking the files and bringing them into version control.",
  ],
  [
    "ABI Cyber AI",
    "Code review",
    "A local workspace for reviewing source code, recording suspected weaknesses and evaluating detection accuracy against known examples.",
  ],
  [
    "ABI Commerce",
    "Store operations",
    "A workspace for Shopify catalog review, product previews and order preparation. The pilot keeps checkout separate from testing.",
  ],
  [
    "ABI Quant",
    "Trading research",
    "A research environment for checking tick data and comparing strategies after spreads and fees. It records failed validation results alongside successful runs.",
  ],
  [
    "ABI Jarvis",
    "Media tools",
    "A local workflow for planning videos and comparing how image and video models run on a laptop GPU.",
  ],
];
const chapters = [
  {
    title: "Booking a session",
    icon: CalendarDays,
    body: "Two people can choose the same hour before either saves. Nexora checks the staff member and time again before saving. When another tab has already saved a change, the second one gets the updated availability.",
  },
  {
    title: "Following a customer",
    icon: UsersRound,
    body: "A booking and a purchase both reference one customer ID. Open the customer record to see the timeline, order total and notes together, even if the customer changes their name.",
  },
  {
    title: "Selling a product",
    icon: ShoppingBag,
    body: "Nexora looks up the price, checks available units and saves the stock change with the order. Each order keeps the price at checkout, so a later price edit won’t change past sales.",
  },
  {
    title: "Reporting sales",
    icon: ChartSpline,
    body: "Sales come from fulfilled orders and completed sessions. Scheduled work stays out of revenue. Change the reporting period or download the underlying transactions to reconcile the total.",
  },
];
export default function Portfolio() {
  const [active, setActive] = useState(-1),
    [menu, setMenu] = useState(false),
    [copied, setCopied] = useState(false),
    [caseOpen, setCase] = useState(false);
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
    <main className="portfolio" id="top">
      <a className="skip" href="#work">
        Skip to work
      </a>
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
            <a className="primary" href="/nexora">
              View project{" "}
              <svg
                width="18"
                height="18"
                aria-hidden="true"
                viewBox="0 0 20 20"
                stroke="currentColor"
                fill="none"
                strokeWidth="1.8"
              >
                <path d="M8 4H3v13h13v-5M10 3h7v7M17 3 8 12" />
              </svg>
            </a>
            <button className="lineLink" onClick={() => setCase(true)}>
              Case study
            </button>
          </div>
        </div>
      </section>
      <section className="others" aria-label="Other projects">
        <div className="indexRow">
          <h2>Other projects</h2>
          {other.map(([name], i) => (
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
            <h3>{other[active][1]}</h3>
            <p>{other[active][2]}</p>
          </div>
        )}
      </section>
      <section id="about" className="pSection">
        <h2>About</h2>
        <div>
          <p className="lead">
            I’m Abi, a developer in Addis Ababa. I build the screens people use
            and the systems that keep their data in sync.
          </p>
          <p className="bodyText">
            I like problems that start with a simple question. Can two customers
            book the same hour? What happens when the last item sells? In
            Nexora, those questions shape both the interface and the way a
            change is saved.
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
            <a href={github + "/abitena442-coder.github.io"} className="secondary" target="_blank" rel="noreferrer">
              <Code2 size={18} /> View source
            </a>
            <a href="/api-guide" className="lineLink">
              API guide
            </a>
          </div>
        </div>
      </section>
      <section id="contact" className="pSection">
        <h2>Contact</h2>
        <div>
          <p className="lead">Find me on GitHub.</p>
          <div className="contactLine">
            <a className="lineLink" href={github} target="_blank" rel="noreferrer">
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
      <footer>
        <span>© Abi Tena</span>
        <a href="#top">Back to top</a>
      </footer>
      {caseOpen && (
        <Modal wide title="Nexora" close={() => setCase(false)}>
          <div className="case">
            <figure className="concept">
              <img
                className="dayShot"
                src="/nexora.webp"
                alt="Nexora dashboard on a silver laptop"
              />
              <img
                className="nightShot"
                src="/nexora-night.webp"
                alt="Nexora dashboard in dark mode"
              />
              <figcaption>Dashboard concept with sample data</figcaption>
            </figure>
            <p className="lead">One record from booking to checkout.</p>
            <p>
              Imagine a photo studio that books portraits and sells prints. A
              customer wants to move a session and check on a print order in the
              same call. The team needs both in one place.
            </p>
            <p>Signed-in workspaces use a server and database. The GitHub Pages demo runs the same rules in your browser with fictional records.</p>
            <p className="caseTech">
              <Layers3 /> React · TypeScript · Cloudflare Workers · D1
            </p>
            {chapters.map((c) => (
              <section key={c.title}>
                <c.icon />
                <div>
                  <h3>{c.title}</h3>
                  <p>{c.body}</p>
                </div>
              </section>
            ))}
            <h3>The tradeoff</h3>
            <p>
              Each visitor has a small, separate demo workspace. A single
              version check protects every write, including unrelated ones. For
              a busier store, I’d split inventory and schedules into separate
              tables so different staff could update them independently.
            </p>
            <div className="actionRow">
              <a className="primary" href="/nexora">
                Explore demo
              </a>
              <a href="/api-guide" className="lineLink">
                API guide
              </a>
            </div>
          </div>
        </Modal>
      )}
    </main>
  );
}
