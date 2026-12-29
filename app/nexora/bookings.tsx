import { useState } from "react";
import { CalendarDays, Plus } from "lucide-react";
import { pretty, money } from "../../lib/format";
import type { Booking, Store } from "../../lib/nexora";
import { SearchBox, matches } from "./controls";
import type { OpenDialog } from "./dialogs";

type Props = { store: Store; open: OpenDialog };

export function NewBooking({ store, open }: Props) {
  return (
    <button
      className="solid"
      disabled={store.paused}
      onClick={() => open({ kind: "booking" })}
    >
      <Plus /> New booking
    </button>
  );
}

export function BookingList({
  bookings,
  store,
  open,
}: Props & { bookings: Booking[] }) {
  const customers = new Map(store.people.map((person) => [person.id, person]));
  return bookings.length ? (
    bookings.map((booking) => (
      <button
        className="record"
        key={booking.id}
        onClick={() => open({ kind: "session", booking })}
      >
        <div className="rowName">
          <span className="badgeIcon">
            <CalendarDays />
          </span>
          <div>
            <b>{booking.service}</b>
            <small>
              {customers.get(booking.client)?.name} · {booking.staff}
            </small>
          </div>
        </div>
        <div className="recordDate">
          {pretty(booking.day)}
          <small>{booking.time} EAT</small>
        </div>
        <span className={"tag " + booking.status}>{booking.status}</span>
      </button>
    ))
  ) : (
    <p className="empty">No sessions match this view.</p>
  );
}

export function byAppointment(a: Booking, b: Booking) {
  return (a.day + a.time).localeCompare(b.day + b.time);
}

export function Bookings({ store, open }: Props) {
  const [query, setQuery] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("Scheduled");
  const names = new Map(store.people.map((person) => [person.id, person.name]));
  const filtered = store.bookings
    .filter(
      (booking) =>
        (status === "All" || booking.status === status) &&
        (!date || date === booking.day) &&
        matches(
          query,
          booking.staff,
          booking.service,
          names.get(booking.client) ?? "",
        ),
    )
    .sort(byAppointment);

  return (
    <section className="box">
      <div className="tools">
        <SearchBox label="Find a session" value={query} onChange={setQuery} />
        <select
          aria-label="Booking status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {["Scheduled", "Completed", "Cancelled", "All"].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <input
          aria-label="Filter by date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        {date && (
          <button className="link" onClick={() => setDate("")}>
            Clear date
          </button>
        )}
      </div>
      <BookingList bookings={filtered} store={store} open={open} />
    </section>
  );
}

export function SessionDetails({
  store,
  booking,
  open,
}: Props & { booking: Booking }) {
  const customer = store.people.find((person) => person.id === booking.client);
  return (
    <>
      <span className={"tag " + booking.status}>{booking.status}</span>
      <h3>
        {booking.service} · {money(booking.price)}
      </h3>
      <p>
        {pretty(booking.day)} · {booking.time} EAT
        <br />
        60 minutes with {booking.staff}
      </p>
      {customer && (
        <p>
          Customer ·{" "}
          <button
            className="link"
            onClick={() => open({ kind: "profile", customer })}
          >
            {customer.name}
          </button>
        </p>
      )}
      {booking.status === "Scheduled" && (
        <div className="tools">
          <button
            className="solid"
            onClick={() => open({ kind: "finish", booking })}
          >
            Complete
          </button>
          <button
            className="outline"
            disabled={store.paused}
            onClick={() => open({ kind: "booking", booking })}
          >
            Edit
          </button>
          <button
            className="link danger"
            onClick={() => open({ kind: "cancel", booking })}
          >
            Cancel booking
          </button>
        </div>
      )}
    </>
  );
}
