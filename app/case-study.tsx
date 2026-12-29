import {
  Layers3,
  CalendarDays,
  UsersRound,
  ShoppingBag,
  ChartSpline,
} from "lucide-react";
import { Modal } from "./shared";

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

export function CaseStudy({ onClose }: { onClose: () => void }) {
  return (
    <Modal wide title="Nexora" close={onClose}>
      <div className="case">
        <figure className="concept">
          <img
            className="dayShot"
            src="./public/nexora.webp"
            alt="Nexora dashboard on a silver laptop"
          />
          <img
            className="nightShot"
            src="./public/nexora-night.webp"
            alt="Nexora dashboard in dark mode"
          />
          <figcaption>Dashboard concept with sample data</figcaption>
        </figure>
        <p className="lead">A portrait session and a print order.</p>
        <p>
          If a customer calls to move a session and check a print order, the
          studio can handle both from the same customer record.
        </p>
        <p>
          Signed-in workspaces use a server and database. The GitHub Pages demo
          runs the same rules in your browser with fictional records.
        </p>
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
        <h3>Why a single revision?</h3>
        <p>
          Each visitor has a small, separate demo workspace. A single version
          check protects every write, including unrelated ones. For a busier
          store, I’d split inventory and schedules into separate tables so
          different staff could update them independently.
        </p>
        <div className="actionRow">
          <a className="primary" href="?view=nexora">
            Explore demo
          </a>
          <a href="?view=api-guide" className="lineLink">
            API guide
          </a>
        </div>
      </div>
    </Modal>
  );
}
