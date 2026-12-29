import {
  ChartSpline,
  LayoutDashboard,
  CalendarDays,
  UsersRound,
  ShoppingBag,
  Settings2,
  Store as StoreIcon,
  BookOpen,
} from "lucide-react";
import { ThemeToggle, NexMark } from "../shared";
import type { Store } from "../../lib/nexora";

const nav = [
  ["overview", "Overview", LayoutDashboard],
  ["bookings", "Bookings", CalendarDays],
  ["customers", "Customers", UsersRound],
  ["marketplace", "Marketplace", ShoppingBag],
  ["analytics", "Analytics", ChartSpline],
  ["storefront", "Storefront", StoreIcon],
  ["admin", "Administration", Settings2],
] as const;

export function activeSection() {
  const hash = location.hash.slice(1);
  return nav.find(([key]) => key === hash) ?? nav[0];
}

type Props = {
  tab: (typeof nav)[number][0];
  stores: Store[];
  index: number;
  busy: boolean;
  onSwitch: (index: number) => void;
};

export function Navigation({ tab, stores, index, busy, onSwitch }: Props) {
  return (
    <aside>
      <div className="nxBrand">
        <a href="#overview">
          <NexMark /> NEXORA
        </a>
        <ThemeToggle />
      </div>
      <select
        className="storeSwitch"
        aria-label="Switch business"
        disabled={busy}
        value={index}
        onChange={(event) => onSwitch(Number(event.target.value))}
      >
        {stores.map((store, i) => (
          <option value={i} key={store.name}>
            {store.name}
          </option>
        ))}
      </select>
      <nav aria-label="Workspace">
        {nav.map(([key, label, Icon]) => (
          <a
            key={key}
            href={"#" + key}
            aria-current={key === tab ? "page" : undefined}
          >
            <Icon />
            {label}
          </a>
        ))}
      </nav>
      <div className="sideEnd">
        <a href="?view=api-guide">
          <BookOpen />
          API guide
        </a>
        <a href="./">Abi Tena · Portfolio</a>
      </div>
    </aside>
  );
}
