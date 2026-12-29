import {
  CalendarDays,
  CheckCircle2,
  ShoppingBag,
  UsersRound,
} from "lucide-react";
import type { Store } from "../../lib/nexora";
import { money, pretty } from "../../lib/format";
import { BookingList, byAppointment } from "./bookings";
import { Report } from "./report";
import type { OpenDialog } from "./dialogs";

const activityTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "Africa/Addis_Ababa",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

function recentEvents(store: Store) {
  const entries = store.history.slice(0, 4).map(({ event, when }) => ({
    title: event,
    time: activityTime.format(new Date(when)) + " EAT",
  }));
  const names = new Map(store.people.map((person) => [person.id, person.name]));
  for (const order of store.orders) {
    if (entries.length >= 4) break;
    if (!order.id.startsWith("o")) continue;
    entries.push({
      title:
        (names.get(order.client) ?? "Customer") + " · " + money(order.total),
      time: pretty(order.day),
    });
  }
  return entries;
}

export function Overview({ store, open }: { store: Store; open: OpenDialog }) {
  const upcoming = store.bookings
    .filter((booking) => booking.status === "Scheduled")
    .sort(byAppointment);
  const events = recentEvents(store);
  return (
    <>
      <div className="stats">
        <a href="#bookings">
          <CalendarDays />
          Upcoming bookings<b>{upcoming.length}</b>
        </a>
        <a href="#customers">
          <UsersRound />
          Customers<b>{store.people.length}</b>
        </a>
        <a href="#marketplace">
          <ShoppingBag />
          Orders<b>{store.orders.length}</b>
        </a>
      </div>
      <div className="split">
        <Report store={store} full={false} />
        <section className="box activity">
          <h2>Recent activity</h2>
          {events.map(({ title, time }, index) => (
            <div key={index} className="event">
              <CheckCircle2 />
              <div>
                {title}
                <small>{time}</small>
              </div>
            </div>
          ))}
        </section>
      </div>
      <section className="box">
        <div className="between">
          <h2>Upcoming bookings</h2>
          <a href="#bookings">View all</a>
        </div>
        <BookingList
          store={store}
          open={open}
          bookings={upcoming.slice(0, 4)}
        />
      </section>
    </>
  );
}
