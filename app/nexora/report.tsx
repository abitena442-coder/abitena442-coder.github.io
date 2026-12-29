import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { day, pretty, money } from "../../lib/format";
import { paidRows, type Store } from "../../lib/nexora";

function summarize(store: Store, period: number) {
  const dates = Array.from({ length: period }, (_, i) => day(i + 1 - period));
  const sales = paidRows(store).filter(
    (row) => row.date >= dates[0] && row.date <= dates[period - 1],
  );
  const daily = new Map<string, number>();
  for (const sale of sales) {
    daily.set(sale.date, (daily.get(sale.date) ?? 0) + sale.amount);
  }
  const values = dates.map((date) => daily.get(date) ?? 0);
  const totals: number[] = [];
  let total = 0;
  values.forEach((v) => {
    total += v;
    totals.push(total);
  });
  const max = Math.max(total, 100),
    pts = totals.map((v, i) => [
      (600 * i) / (period - 1),
      155 - (144 * v) / max,
    ]);
  const path = "M" + pts.map((pt) => pt.join(",")).join(" L");
  const csv = [
    "Date,Source,Reference,Amount (USD)",
    ...sales.map((v) =>
      [v.date, v.source, v.ref, (v.amount / 100).toFixed(2)].join(","),
    ),
  ].join("\r\n");
  return { dates, sales, values, totals, total, pts, path, csv };
}

export function Report({ store, full }: { store: Store; full: boolean }) {
  const [period, setPeriod] = useState(30),
    [hover, setHover] = useState<number | null>(null);
  const { dates, sales, values, totals, total, pts, path, csv } = useMemo(
    () => summarize(store, period),
    [store, period],
  );
  const i = hover == null ? period - 1 : Math.min(hover, period - 1);
  return (
    <>
      <section className="box report">
        <div className="between">
          <div>
            <h2>Cumulative sales</h2>
            <strong>{money(total)}</strong>
          </div>
          <select
            aria-label="Reporting period"
            value={period}
            onChange={(e) => {
              setPeriod(+e.target.value);
              setHover(null);
            }}
          >
            {[7, 14, 30, 60].map((n) => (
              <option value={n} key={n}>
                Last {n} days
              </option>
            ))}
          </select>
        </div>
        <p className="sub">
          {pretty(dates[i])} · {money(values[i])} on the day ·{" "}
          {money(totals[i])} to date
        </p>
        <svg
          className="plot"
          viewBox="0 0 600 160"
          preserveAspectRatio="none"
          role="img"
          aria-label={
            "Cumulative sales in " + period + " days, " + money(total)
          }
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setHover(
              Math.max(
                0,
                Math.round(((e.clientX - r.left) * (period - 1)) / r.width),
              ),
            );
          }}
          onPointerLeave={() => setHover(null)}
        >
          <defs>
            <linearGradient id="area" x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".24" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".01" />
            </linearGradient>
          </defs>
          <path
            d="M0 10H600M0 46H600M0 82H600M0 118H600M0 155H600"
            stroke="var(--rule)"
            fill="none"
            strokeDasharray="4 4"
          />
          <path d={path + " L600 157 L0 157 Z"} fill="url(#area)" />
          <path
            d={path}
            stroke="currentColor"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
            fill="none"
          />
          <circle
            cx={pts[i][0]}
            cy={pts[i][1]}
            r={4}
            stroke="currentColor"
            strokeWidth="2"
            fill="var(--paper)"
          />
        </svg>
        <div className="between sub">
          {[0, Math.floor(period / 2), period - 1].map((n) => (
            <span key={n}>{pretty(dates[n]).split(",")[0]}</span>
          ))}
        </div>
      </section>
      {full && (
        <section className="box">
          <div className="between">
            <h2>Transactions ({sales.length})</h2>
            <a
              className="outline"
              download="nexora-sales.csv"
              href={"data:text/csv;charset=utf-8," + encodeURIComponent(csv)}
            >
              <Download size={17} /> Export CSV
            </a>
          </div>
          <p className="sub">Completed bookings and fulfilled orders · USD</p>
          {sales.map((row) => (
            <div className="record" key={row.ref}>
              <div>
                <b>{store.people.find((p) => p.id === row.client)?.name}</b>
                <small>
                  {row.source} · {pretty(row.date)}
                </small>
              </div>
              <b>{money(row.amount)}</b>
            </div>
          ))}
          {!sales.length && <p>No completed transactions in this period.</p>}
        </section>
      )}
    </>
  );
}
