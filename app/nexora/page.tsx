"use client";
import { useEffect, useState } from "react";
import {
  ChartSpline,
  LayoutDashboard,
  CalendarDays,
  UsersRound,
  ShoppingBag,
  Settings2,
  Plus,
  Minus,
  ShoppingCart,
  Store as StoreIcon,
  Package,
  Search,
  Clock3,
  BookOpen,
  CheckCircle2,
  PenLine,
  ReceiptText,

} from "lucide-react";
import { ThemeToggle, Modal, NexMark } from "../shared";
import {
  type Envelope,
  type Change,
  type Booking,
  type Customer,
  type Product,
  paidRows,
  pretty,
  money,
  day,
} from "../../lib/nexora";
import { load, commit } from "./storage";
import { BookingForm, CustomerForm, ItemForm, PersonSelect } from "./forms";
import { Report } from "./report";
import "./workspace.css";
const nav = [
  ["overview", "Overview", LayoutDashboard],
  ["bookings", "Bookings", CalendarDays],
  ["customers", "Customers", UsersRound],
  ["marketplace", "Marketplace", ShoppingBag],
  ["analytics", "Analytics", ChartSpline],
  ["storefront", "Storefront", StoreIcon],
  ["admin", "Administration", Settings2],
] as const;
const names = {
  booking: "New booking",
  customer: "New customer",
  profile: "Customer details",
  product: "New product",
  staff: "Add staff member",
  service: "New service",
  cart: "Review order",
  reset: "Reset this business?",
  session: "Booking details",
  cancel: "Cancel booking?",
  finish: "Complete session?",
  order: "Order receipt",
};
type Dialog = keyof typeof names;
export default function Nexora() {
  const [state, setState] = useState<Envelope>(),
    [index, setIndex] = useState(0),
    [tab, setTab] = useState("overview");
  const [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  const [modal, setModal] = useState<Dialog>(),
    [search, setSearch] = useState(""),
    [status, setStatus] = useState("Scheduled"),
    [date, setDate] = useState("");
  const [customer, setCustomer] = useState<Customer>(),
    [booking, setBooking] = useState<Booking>(),
    [product, setProduct] = useState<Product>(),
    [receipt, setReceipt] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const loadData = () => {
    setError("");
    load()
      .then(setState)
      .catch(() =>
        setError(
          "Could not open the demo. Check your connection and allow browser storage.",
        ),
      );
  };
  useEffect(() => {
    document.title = "Nexora — Abi Tena";
    function navigate() {
      const key = location.hash.slice(1);
      setTab(nav.some(([k]) => k === key) ? key : "overview");
      setSearch("");
      setModal(undefined);
      setError("");
      setDate("");
      setStatus("Scheduled");
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    navigate();
    loadData();
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  useEffect(() => {
    if (notice) {
      const t = window.setTimeout(() => setNotice(""), 3800);
      return () => window.clearTimeout(t);
    }
  }, [notice]);
  if (!state)
    return (
      <main className="loading">
        <NexMark />
        {error ? (
          <>
            <p>{error}</p>
            <button onClick={loadData}>Try again</button>
          </>
        ) : (
          <span>Opening Nexora…</span>
        )}
        <a href="/">Portfolio</a>
      </main>
    );
  const s = state.data.stores[index],
    sales = paidRows(s);
  const people = (id: string) => s.people.find((p) => p.id === id)!;
  const personName = (id: string) => people(id)?.name || "Customer";
  const closed = s.paused;
  const list = s.bookings
    .slice()
    .sort((a, b) => (a.day + a.time).localeCompare(b.day + b.time));
  const upcoming = list.filter((b) => b.status === "Scheduled");
  const matches = (...args: string[]) =>
    args.join(" ").toLowerCase().includes(search.toLowerCase().trim());
  const filtered = list.filter(
    (b) =>
      (status === "All" || b.status === status) &&
      (!date || date === b.day) &&
      matches(b.staff, b.service, personName(b.client)),
  );
  const customers = s.people.filter((p) => matches(p.name, p.email));
  const amountFor = (id: string) =>
    sales.filter((row) => row.client === id).reduce((t, r) => t + r.amount, 0);
  const orders = s.orders.filter((o) =>
    matches(personName(o.client), ...o.items.map((p) => p.name)),
  );
  const latestOrder = s.orders.find((o) => o.id === receipt);
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const total = s.products.reduce((n, p) => n + (cart[p.id] || 0) * p.price, 0);
  const action = (dialog?: Dialog) => {
    setError("");
    setModal(dialog);
  };
  const openBooking = (row?: Booking, p?: Customer) => {
    setBooking(row);
    setCustomer(p);
    action("booking");
  };
  const openPerson = (p?: Customer) => {
    setCustomer(p);
    action(p ? "profile" : "customer");
  };
  const openItem = (p?: Product) => {
    setProduct(p);
    action("product");
  };
  const save = async (change: Change) => {
    if (!state || busy) return;
    setBusy(true);
    setError("");
    try {
      await commit(state, index, change, (next) => {
        setState(next);
        if (next.revision !== state.revision + 1) setCart({});
      });
      if (change.type === "reset" || change.type === "order") setCart({});
      if (change.type === "booking") {
        setStatus("Scheduled");
        setDate("");
        setSearch("");
      }
      if (change.type === "customer" || change.type === "product")
        setSearch("");
      setModal(undefined);
      setNotice(
        change.type === "order"
          ? "Sample order fulfilled · " + money(total)
          : change.type === "booking"
            ? "Booking confirmed"
            : change.type === "reset"
              ? "Sample data restored"
              : "Changes saved",
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save.");
    } finally {
      setBusy(false);
    }
  };
  const adjust = (p: Product, q: number) =>
    setCart((c) => {
      const updated = { ...c },
        quantity = Math.min(p.stock, (c[p.id] || 0) + q);
      if (quantity > 0) updated[p.id] = quantity;
      else delete updated[p.id];
      return updated;
    });
  const counter = (p: Product) => (
    <div className="counter">
      <button
        type="button"
        aria-label={"Remove " + p.name}
        onClick={() => adjust(p, -1)}
      >
        <Minus />
      </button>
      <b>{cart[p.id]}</b>
      <button
        type="button"
        aria-label={"Add another " + p.name}
        disabled={cart[p.id] >= p.stock}
        onClick={() => adjust(p, 1)}
      >
        <Plus />
      </button>
    </div>
  );
  const searchBox = (placeholder: string) => (
    <label className="lookup">
      <Search size={18} />
      <input
        type="search"
        value={search}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => setSearch(e.target.value)}
      />
    </label>
  );
  const newBooking = (
    <button className="solid" disabled={closed} onClick={() => openBooking()}>
      <Plus />
      New booking
    </button>
  );
  const rows = (bookings: Booking[]) =>
    bookings.length ? (
      bookings.map((b) => (
        <button
          className="record"
          key={b.id}
          onClick={() => {
            setBooking(b);
            action("session");
          }}
        >
          <div className="rowName">
            <span className="badgeIcon">
              <CalendarDays />
            </span>
            <div>
              <b>{b.service}</b>
              <small>
                {personName(b.client)} · {b.staff}
              </small>
            </div>
          </div>
          <div className="recordDate">
            {pretty(b.day)}
            <small>{b.time} EAT</small>
          </div>
          <span className={"tag " + b.status}>{b.status}</span>
        </button>
      ))
    ) : (
      <p className="empty">No sessions match this view.</p>
    );
  const shop = tab === "storefront";
  const cartButton = (
    <button className="solid" disabled={closed} onClick={() => action("cart")}>
      <ShoppingCart />
      Cart ({cartCount})
    </button>
  );
  const activeTitle = nav.find((n) => n[0] === tab)?.[1];
  return (
    <main className="nx">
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
          onChange={(e) => {
            setIndex(+e.target.value);
            setCart({});
            setSearch("");
            setDate("");
            setStatus("Scheduled");
            setNotice("");
            action();
          }}
        >
          {state.data.stores.map((store, i) => (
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
          <a href="/api-guide">
            <BookOpen />
            API guide
          </a>
          <a href="/">Abi Tena · Portfolio</a>
        </div>
      </aside>
      <div className="desk">
        <div className="nxStrip">
          <span>
            Demo ·{" "}
            {state.device ? "Saved in this browser" : "Private workspace"} · USD
          </span>
          <a href="/">Back to portfolio</a>
        </div>
        <header className="between nxTitle">
          <h1>{shop ? s.name : activeTitle}</h1>
          {["overview", "bookings"].includes(tab) && newBooking}
          {tab === "customers" && (
            <button className="solid" onClick={() => openPerson()}>
              <Plus />
              New customer
            </button>
          )}
          {tab === "marketplace" && (
            <button className="outline" onClick={() => openItem()}>
              <Plus />
              Add product
            </button>
          )}
          {(shop || tab === "marketplace") && cartButton}
        </header>
        {error && !modal && (
          <p role="alert" className="err">
            {error}
          </p>
        )}
        {closed && (
          <p className="paused">
            This storefront is paused. Reopen it in{" "}
            <a href="#admin">Administration</a> to take orders or bookings.
          </p>
        )}
        {tab === "overview" && (
          <>
            <div className="stats">
              <a href="#bookings">
                <CalendarDays />
                Upcoming bookings<b>{upcoming.length}</b>
              </a>
              <a href="#customers">
                <UsersRound />
                Customers<b>{s.people.length}</b>
              </a>
              <a href="#marketplace">
                <ShoppingBag />
                Orders<b>{s.orders.length}</b>
              </a>
            </div>
            <div className="split">
              <Report store={s} full={false} />
              <section className="box activity">
                <h2>Recent activity</h2>
                {[
                  ...s.history
                    .slice(0, 3)
                    .map((h) => [
                      h.event,
                      new Date(h.when).toLocaleString("en-US", {
                        timeZone: "Africa/Addis_Ababa",
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      }) + " EAT",
                    ]),
                  ...s.orders
                    .filter((o) => o.id.length < 5)
                    .slice(0, 3)
                    .map((o) => [
                      personName(o.client) + " · " + money(o.total),
                      pretty(o.day),
                    ]),
                ]
                  .slice(0, 4)
                  .map(([a, b], i) => (
                    <div key={i} className="event">
                      <CheckCircle2 />
                      <div>
                        {a}
                        <small>{b}</small>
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
              {rows(upcoming.slice(0, 4))}
            </section>
          </>
        )}
        {tab === "bookings" && (
          <section className="box">
            <div className="tools">
              {searchBox("Find a session")}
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
            {rows(filtered)}
          </section>
        )}
        {tab === "customers" && (
          <section className="box">
            <div className="between">
              {searchBox("Find by name or email")}
              <span className="sub">{customers.length} customers</span>
            </div>
            {customers.map((p) => (
              <button
                className="record"
                key={p.id}
                onClick={() => openPerson(p)}
              >
                <div className="rowName">
                  <span className="badgeIcon">{p.name[0]}</span>
                  <div>
                    <b>{p.name}</b>
                    <small>{p.email}</small>
                  </div>
                </div>
                <div>
                  {money(amountFor(p.id))}
                  <small>Total spent</small>
                </div>
              </button>
            ))}
            {!customers.length && (
              <p className="empty">No customers match your search.</p>
            )}
          </section>
        )}
        {shop && (
          <section className="box">
            <div className="between">
              <h2>Book a service</h2>
              {newBooking}
            </div>
            <p className="sub">
              Choose a sample customer at checkout. No payments are taken.
            </p>
            {s.services.map((v) => (
              <div key={v.name} className="record">
                <div>
                  {v.name}
                  <small>1 hour</small>
                </div>
                <b>{money(v.price)}</b>
              </div>
            ))}
          </section>
        )}
        {(shop || tab === "marketplace") && (
          <>
            <section className="box">
              <div className="between">
                <h2>{shop ? "Shop" : "Inventory"}</h2>
                {searchBox("Find products")}
              </div>
              {s.products
                .filter((p) => matches(p.name))
                .map((p) => (
                  <div key={p.id} className="record">
                    <div className="rowName">
                      <span className="badgeIcon">
                        <Package />
                      </span>
                      <div>
                        <b>{p.name}</b>
                        <small>
                          {money(p.price)} · {p.stock} in stock
                        </small>
                      </div>
                    </div>
                    <div className="tools">
                      {!shop && (
                        <button
                          className="iconBtn"
                          onClick={() => openItem(p)}
                          aria-label={"Edit " + p.name}
                        >
                          <PenLine />
                        </button>
                      )}
                      {cart[p.id] ? (
                        counter(p)
                      ) : (
                        <button
                          className="outline"
                          onClick={() => adjust(p, 1)}
                          disabled={!p.stock || closed}
                        >
                          {p.stock ? "Add to cart" : "Sold out"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              {!s.products.some((p) => matches(p.name)) && (
                <p className="empty">No matching products.</p>
              )}
            </section>
            {!shop && (
              <section className="box">
                <div className="between">
                  <h2>Fulfilled orders</h2>
                  <span className="sub">{orders.length} orders</span>
                </div>
                {orders.map((o) => (
                  <button
                    key={o.id}
                    className="record"
                    onClick={() => {
                      setReceipt(o.id);
                      action("order");
                    }}
                  >
                    <div className="rowName">
                      <ReceiptText />
                      <div>
                        <b>{personName(o.client)}</b>
                        <small>
                          {pretty(o.day)} ·{" "}
                          {o.items
                            .map((p) => p.name + " × " + p.quantity)
                            .join(", ")}
                        </small>
                      </div>
                    </div>
                    <b>{money(o.total)}</b>
                  </button>
                ))}
              </section>
            )}
          </>
        )}
        {tab === "analytics" && <Report store={s} full />}
        {tab === "admin" && (
          <>
            <section className="box">
              <div className="between">
                <h2>{s.name}</h2>
                <button
                  className="outline"
                  disabled={busy}
                  onClick={() => save({ type: "pause" })}
                >
                  {s.paused ? "Reopen" : "Pause"} storefront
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
                  <button className="link" onClick={() => action("staff")}>
                    Add staff
                  </button>
                </div>
                {s.staff.map((n) => (
                  <div className="record" key={n}>
                    {n}
                  </div>
                ))}
              </section>
              <section className="box">
                <div className="between">
                  <h2>Services</h2>
                  <button className="link" onClick={() => action("service")}>
                    Add service
                  </button>
                </div>
                {s.services.map((v) => (
                  <div className="record" key={v.name}>
                    {v.name}
                    <b>{money(v.price)}</b>
                  </div>
                ))}
              </section>
            </div>
            <section className="box">
              <div className="between">
                <h2>Activity log</h2>
                <button className="outline" onClick={() => action("reset")}>
                  Reset demo
                </button>
              </div>
              {s.history.map((h, i) => (
                <div className="event" key={i}>
                  <Clock3 />
                  <div>
                    {h.event}
                    <small>
                      {new Date(h.when).toLocaleString("en-US", {
                        timeZone: "Africa/Addis_Ababa",
                      })}{" "}
                      EAT
                    </small>
                  </div>
                </div>
              ))}
            </section>
          </>
        )}
        <div className="nxBottom">
          <span>Sample data · No payments or emails</span>
          <a href="/api-guide">API guide</a>
        </div>
      </div>
      {notice && (
        <div className="toast" role="status">
          <CheckCircle2 />
          {notice}
        </div>
      )}
      {modal && (
        <Modal
          key={modal}
          title={
            modal === "booking" && booking
              ? "Edit booking"
              : modal === "customer" && customer
                ? "Edit customer"
                : modal === "product" && product
                  ? "Edit product"
                  : names[modal]
          }
          close={() => {
            if (!busy) action();
          }}
        >
          <fieldset disabled={busy} className="dialogBody">
            {modal === "booking" && (
              <BookingForm
                store={s}
                record={booking}
                customer={customer?.id}
                save={save}
              />
            )}
            {modal === "customer" && (
              <CustomerForm person={customer} save={save} />
            )}
            {["product", "staff", "service"].includes(modal) && (
              <ItemForm
                kind={modal as "product" | "staff" | "service"}
                product={modal === "product" ? product : undefined}
                save={save}
              />
            )}
            {modal === "profile" && customer && (
              <>
                <h3>{customer.name}</h3>
                <p className="sub">{customer.email}</p>
                <p>{customer.notes || "No notes yet."}</p>
                <div className="tools">
                  <button
                    className="outline"
                    onClick={() => action("customer")}
                  >
                    Edit details
                  </button>
                  <button
                    className="solid"
                    disabled={closed}
                    onClick={() => openBooking(undefined, customer)}
                  >
                    Book session
                  </button>
                </div>
                <h3>History · {money(amountFor(customer.id))} spent</h3>
                {[
                  ...list
                    .filter((b) => b.client === customer.id)
                    .map((b) => ({
                      id: b.id,
                      day: b.day,
                      label: b.service + " · " + b.status,
                      value: b.price,
                    })),
                  ...s.orders
                    .filter((o) => o.client === customer.id)
                    .map((o) => ({
                      id: o.id,
                      day: o.day,
                      label: "Order · " + o.items.map((i) => i.name).join(", "),
                      value: o.total,
                    })),
                ]
                  .sort((a, b) => b.day.localeCompare(a.day))
                  .map((r) => (
                    <div key={r.id} className="record">
                      <div>
                        {r.label}
                        <small>{pretty(r.day)}</small>
                      </div>
                      {money(r.value)}
                    </div>
                  ))}
              </>
            )}
            {modal === "session" && booking && (
              <>
                <span className={"tag " + booking.status}>
                  {booking.status}
                </span>
                <h3>
                  {booking.service} · {money(booking.price)}
                </h3>
                <p>
                  {pretty(booking.day)} · {booking.time} EAT
                  <br />
                  60 minutes with {booking.staff}
                </p>
                <p>
                  Customer ·{" "}
                  <button
                    className="link"
                    onClick={() => openPerson(people(booking.client))}
                  >
                    {personName(booking.client)}
                  </button>
                </p>
                {booking.status === "Scheduled" && (
                  <div className="tools">
                    <button className="solid" onClick={() => action("finish")}>
                      Complete
                    </button>
                    <button
                      className="outline"
                      disabled={closed}
                      onClick={() => openBooking(booking)}
                    >
                      Edit
                    </button>
                    <button
                      className="link danger"
                      onClick={() => action("cancel")}
                    >
                      Cancel booking
                    </button>
                  </div>
                )}
              </>
            )}
            {(modal === "finish" || modal === "cancel") && booking && (
              <>
                <p>
                  {modal === "finish"
                    ? "Record " +
                      money(booking.price) +
                      " as a completed sample sale today."
                    : "Release this time for another booking."}{" "}
                  This closes the session for {personName(booking.client)}.
                </p>
                <button
                  className="solid"
                  onClick={() =>
                    save({
                      type: "status",
                      id: booking.id,
                      status: modal === "finish" ? "Completed" : "Cancelled",
                    })
                  }
                >
                  {modal === "finish"
                    ? "Mark completed"
                    : "Confirm cancellation"}
                </button>
              </>
            )}
            {modal === "reset" && (
              <>
                <p>
                  Replace all your demo changes at {s.name} with fresh sample
                  data? The other business will keep its current records.
                </p>
                <button
                  className="solid"
                  onClick={() => save({ type: "reset" })}
                >
                  Reset {s.name}
                </button>
              </>
            )}
            {modal === "cart" &&
              (cartCount ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    save({
                      type: "order",
                      client: String(
                        new FormData(e.currentTarget).get("client"),
                      ),
                      cart,
                    });
                  }}
                >
                  <PersonSelect store={s} />
                  {s.products
                    .filter((p) => cart[p.id])
                    .map((p) => (
                      <div key={p.id} className="record">
                        <div>
                          {p.name}
                          <small>{money(p.price * cart[p.id])}</small>
                        </div>
                        {counter(p)}
                      </div>
                    ))}
                  <p className="sub">
                    This demo reduces stock and records the sale without
                    charging a card.
                  </p>
                  <button className="solid" disabled={closed}>
                    Place sample order · {money(total)}
                  </button>
                </form>
              ) : (
                <p>Your cart is empty. Add an item from the shop.</p>
              ))}
            {modal === "order" && latestOrder && (
              <>
                <p>
                  {personName(latestOrder.client)} · {pretty(latestOrder.day)}
                </p>
                {latestOrder.items.map((item, i) => (
                  <div className="record" key={i}>
                    {item.name} × {item.quantity}
                    <b>{money(item.price * item.quantity)}</b>
                  </div>
                ))}
                <h3>Total · {money(latestOrder.total)}</h3>
              </>
            )}
          </fieldset>
          {error && (
            <p role="alert" className="err">
              {error}
            </p>
          )}
        </Modal>
      )}
    </main>
  );
}
