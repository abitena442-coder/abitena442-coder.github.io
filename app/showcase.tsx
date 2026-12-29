import {
  CalendarDays,
  UsersRound,
  ShoppingBag,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  UserRound,
  Ellipsis,
} from "lucide-react";
import { NexMark } from "./shared";

function Rail({ current }: { current: string }) {
  const items = [
    ["Bookings", CalendarDays],
    ["Customers", UsersRound],
    ["Marketplace", ShoppingBag],
    ["Analytics", ChartNoAxesCombined],
  ] as const;
  return (
    <div className="rail">
      <b>
        <NexMark /> NEXORA
      </b>
      {items.map(([name, Icon]) => (
        <span key={name} className={current === name ? "on" : ""}>
          <Icon />
          {name}
        </span>
      ))}
    </div>
  );
}

export default function Showcase() {
  return (
    <div className="showcase">
      <img className="ribbon" src="/ribbon.webp" alt="" fetchPriority="high" />
      <a
        className="floatCard schedule"
        href="/nexora#bookings"
        aria-label="Open sample bookings in Nexora"
      >
        <Rail current="Bookings" />
        <div className="pane">
          <div className="miniHead">
            <b>Bookings</b>
            <span>
              <Plus /> New booking
            </span>
          </div>
          <div className="calHead">
            <ChevronLeft /> January 2027 <ChevronRight />
          </div>
          <div className="miniCal">
            {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
              <span key={i}>{d}</span>
            ))}
            {Array.from({ length: 35 }, (_, i) => (
              <span
                className={i === 17 ? "picked" : i < 4 ? "fade" : ""}
                key={i + 7}
              >
                {i < 4 ? 28 + i : i - 3}
              </span>
            ))}
          </div>
        </div>
      </a>
      <a
        className="floatCard client"
        href="/nexora#customers"
        aria-label="Open sample customer records in Nexora"
      >
        <Rail current="Customers" />
        <div className="pane">
          <div className="miniHead">
            <b>Customer</b>
            <Ellipsis />
          </div>
          <div className="person">
            <span>
              <UserRound />
            </span>
            <div>
              <b>Customer #4827</b>
              <small>
                <i />
                Active &nbsp; · &nbsp; Member since Jan 2026
              </small>
            </div>
          </div>
          <div className="miniTabs">
            <b>Overview</b>Bookings<span>Orders</span>
            <span>Notes</span>
          </div>
          <div className="miniInfo">
            <div>
              Email
              <br />
              <b>noa@example.com</b>
            </div>
            <div>
              Visits
              <br />
              <b>12 sessions</b>
            </div>
          </div>
        </div>
      </a>
      <a
        className="floatCard chart"
        href="/nexora#analytics"
        aria-label="Open Nexora sales analytics with sample data"
      >
        <Rail current="Analytics" />
        <div className="pane">
          <div className="miniHead">
            <b>Sales</b>
            <span className="miniPeriod">
              Sample data
            </span>
          </div>
          <div className="miniNums">
            <div>
              Revenue<b>$24,890</b>
            </div>
            <div>
              Orders<b>426</b>
            </div>
            <div>
              Avg. order<b>$58.43</b>
            </div>
          </div>
          <div className="miniPlot">
            <svg viewBox="0 0 320 88" preserveAspectRatio="none">
              <defs>
                <linearGradient id="sky" x2="0" y2="1">
                  <stop stopColor="#1748ff" stopOpacity=".27" />
                  <stop offset="1" stopColor="#7896ff" stopOpacity=".03" />
                </linearGradient>
              </defs>
              <path
                d="M0 10H320M0 35H320M0 60H320M0 85H320"
                stroke="currentColor"
                opacity=".12"
                fill="none"
              />
              <path
                d="M1 76C20 71 27 58 43 63S65 71 82 61 101 38 119 43 138 55 157 44 171 29 190 34 209 42 223 33 241 15 260 19 278 30 294 19L318 6V88H1Z"
                fill="url(#sky)"
              />
              <path
                d="M1 76C20 71 27 58 43 63S65 71 82 61 101 38 119 43 138 55 157 44 171 29 190 34 209 42 223 33 241 15 260 19 278 30 294 19L318 6"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle
                cx="317"
                cy="6"
                r="4"
                fill="var(--paper)"
                stroke="var(--accent)"
                strokeWidth="2.7"
              />
            </svg>
          </div>
          <div className="miniDates">
            <span>Jan 1</span>
            <span>Jan 7</span>
            <span>Jan 14</span>
            <span>Jan 21</span>
            <span>Jan 30</span>
          </div>
        </div>
      </a>
    </div>
  );
}
