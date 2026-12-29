import { Clock3 } from "lucide-react";
import type { Store } from "../../lib/nexora";
import { money } from "../../lib/format";
import type { Save } from "./forms";
import type { OpenDialog } from "./dialogs";

type Props = { store: Store; busy: boolean; open: OpenDialog; save: Save };

export function Administration({ store, busy, open, save }: Props) {
  return (
    <>
      <section className="box">
        <div className="between">
          <h2>{store.name}</h2>
          <button
            className="outline"
            disabled={busy}
            onClick={() => save({ type: "pause" })}
          >
            {store.paused ? "Reopen" : "Pause"} storefront
          </button>
        </div>
        <p className="sub">
          Pausing blocks new orders and bookings for this business.
        </p>
      </section>
      <div className="dual">
        <section className="box">
          <div className="between">
            <h2>Team</h2>
            <button className="link" onClick={() => open({ kind: "staff" })}>
              Add staff
            </button>
          </div>
          {store.staff.map((staff) => (
            <div className="record" key={staff}>
              {staff}
            </div>
          ))}
        </section>
        <section className="box">
          <div className="between">
            <h2>Services</h2>
            <button className="link" onClick={() => open({ kind: "service" })}>
              Add service
            </button>
          </div>
          {store.services.map((service) => (
            <div className="record" key={service.name}>
              {service.name}
              <b>{money(service.price)}</b>
            </div>
          ))}
        </section>
      </div>
      <section className="box">
        <div className="between">
          <h2>Activity log</h2>
          <button className="outline" onClick={() => open({ kind: "reset" })}>
            Reset demo
          </button>
        </div>
        {store.history.map((entry, i) => (
          <div className="event" key={i}>
            <Clock3 />
            <div>
              {entry.event}
              <small>
                {new Date(entry.when).toLocaleString("en-US", {
                  timeZone: "Africa/Addis_Ababa",
                })}{" "}
                EAT
              </small>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
