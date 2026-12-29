import { useState } from "react";
import { paidRows, type Store, type Customer } from "../../lib/nexora";
import { money, pretty } from "../../lib/format";
import { matches, SearchBox } from "./controls";
import type { OpenDialog } from "./dialogs";

export function Customers({ store, open }: { store: Store; open: OpenDialog }) {
  const [query, setQuery] = useState("");
  const customers = store.people.filter((person) =>
    matches(query, person.name, person.email),
  );
  const spent = new Map<string, number>();
  for (const sale of paidRows(store)) {
    spent.set(sale.client, (spent.get(sale.client) ?? 0) + sale.amount);
  }
  return (
    <section className="box">
      <div className="between">
        <SearchBox
          label="Find by name or email"
          value={query}
          onChange={setQuery}
        />
        <span className="sub">{customers.length} customers</span>
      </div>
      {customers.map((person) => (
        <button
          className="record"
          key={person.id}
          onClick={() => open({ kind: "profile", customer: person })}
        >
          <div className="rowName">
            <span className="badgeIcon">{person.name[0]}</span>
            <div>
              <b>{person.name}</b>
              <small>{person.email}</small>
            </div>
          </div>
          <div>
            {money(spent.get(person.id) ?? 0)}
            <small>Total spent</small>
          </div>
        </button>
      ))}
      {!customers.length && (
        <p className="empty">No customers match your search.</p>
      )}
    </section>
  );
}

export function CustomerProfile({
  store,
  customer,
  open,
}: {
  store: Store;
  customer: Customer;
  open: OpenDialog;
}) {
  const spent = paidRows(store)
    .filter((sale) => sale.client === customer.id)
    .reduce((sum, sale) => sum + sale.amount, 0);
  const sessions = store.bookings
    .filter((booking) => booking.client === customer.id)
    .map((booking) => ({
      id: booking.id,
      date: booking.day,
      label: booking.service + " · " + booking.status,
      amount: booking.price,
      show: () => open({ kind: "session", booking }),
    }));
  const purchases = store.orders
    .filter((order) => order.client === customer.id)
    .map((order) => ({
      id: order.id,
      date: order.day,
      label: "Order · " + order.items.map((item) => item.name).join(", "),
      amount: order.total,
      show: () => open({ kind: "order", order }),
    }));
  const history = [...sessions, ...purchases].sort((a, b) =>
    b.date.localeCompare(a.date),
  );
  return (
    <>
      <h3>{customer.name}</h3>
      <p className="sub">{customer.email}</p>
      <p>{customer.notes || "No notes yet."}</p>
      <div className="tools">
        <button
          className="outline"
          onClick={() => open({ kind: "customer", customer })}
        >
          Edit details
        </button>
        <button
          className="solid"
          disabled={store.paused}
          onClick={() => open({ kind: "booking", customer })}
        >
          Book session
        </button>
      </div>
      <h3>History · {money(spent)} spent</h3>
      {history.map((entry) => (
        <button className="record" key={entry.id} onClick={entry.show}>
          <div>
            {entry.label}
            <small>{pretty(entry.date)}</small>
          </div>
          {money(entry.amount)}
        </button>
      ))}
      {!history.length && <p className="sub">No orders or sessions yet.</p>}
    </>
  );
}
