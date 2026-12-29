import { day, money, times } from "./format";
import { sampleStore } from "./sample-data";

export type Customer = {
  id: string;
  name: string;
  email: string;
  notes: string;
};
export type Product = {
  id: string;
  name: string;
  stock: number;
  price: number;
};
export type Booking = {
  id: string;
  client: string;
  staff: string;
  service: string;
  day: string;
  time: string;
  status: "Scheduled" | "Completed" | "Cancelled";
  price: number;
  paid?: string;
};
export type Order = {
  id: string;
  day: string;
  client: string;
  items: { name: string; quantity: number; price: number }[];
  total: number;
};
export type Store = {
  name: string;
  staff: string[];
  services: { name: string; price: number }[];
  people: Customer[];
  products: Product[];
  bookings: Booking[];
  orders: Order[];
  history: { event: string; when: string }[];
  paused: boolean;
};
export type Workspace = { stores: Store[] };
export type Envelope = { data: Workspace; revision: number };
export type Change =
  | {
      type: "customer";
      id?: string;
      name: string;
      email: string;
      notes: string;
    }
  | { type: "product"; id?: string; name: string; stock: number; price: number }
  | {
      type: "booking";
      id?: string;
      client: string;
      service: string;
      staff: string;
      day: string;
      time: string;
    }
  | { type: "status"; id: string; status: "Completed" | "Cancelled" }
  | { type: "order"; client: string; cart: Record<string, number> }
  | { type: "pause" | "reset" }
  | { type: "staff"; name: string }
  | { type: "service"; name: string; price: number };

export const paidRows = (store: Store) =>
  [
    ...store.orders.map((order) => ({
      date: order.day,
      source: "Order",
      ref: order.id,
      amount: order.total,
      client: order.client,
    })),
    ...store.bookings
      .filter((booking) => booking.status === "Completed")
      .map((booking) => ({
        date: booking.paid || booking.day,
        source: "Booking",
        ref: booking.id,
        amount: booking.price,
        client: booking.client,
      })),
  ].sort((a, b) => b.date.localeCompare(a.date));

export function isSlotAvailable(
  store: Store,
  staff: string,
  date: string,
  time: string,
  excludeId?: string,
) {
  return (
    Date.parse(date + "T" + time + ":00+03:00") > Date.now() &&
    !store.bookings.some(
      (booking) =>
        booking.id !== excludeId &&
        booking.status !== "Cancelled" &&
        booking.staff === staff &&
        booking.day === date &&
        booking.time === time,
    )
  );
}

function check(ok: unknown, message: string): asserts ok {
  if (!ok) throw Error(message);
}

function text(value: string, max = 64, min = 1) {
  check(
    typeof value === "string" &&
      value.trim().length >= min &&
      value.trim().length <= max,
    "Check the length of your text fields.",
  );
  return value.trim();
}

function amount(n: number, max = 10_000_000, min = 1) {
  check(
    Number.isSafeInteger(n) && n >= min && n <= max,
    "Enter a valid amount within range.",
  );
  return n;
}

function find<T extends { id: string }>(list: T[], id: string) {
  const row = list.find((item) => item.id === id);
  check(row, "Record no longer exists. Refresh and try again.");
  return row;
}

export function applyChange(
  data: Workspace,
  index: number,
  change: Change,
): Workspace {
  check(Number.isInteger(index) && !!data.stores[index], "Select a business.");
  check(change && typeof change === "object", "Missing action.");
  const next = structuredClone(data);
  const store = next.stores[index];
  let event = "";
  const id = crypto.randomUUID();
  switch (change.type) {
    case "reset":
      next.stores[index] = sampleStore(index);
      return next;
    case "pause":
      store.paused = !store.paused;
      event = store.paused ? "Storefront paused" : "Storefront reopened";
      break;
    case "staff": {
      const name = text(change.name, 36);
      check(
        store.staff.length < 16 &&
          !store.staff.some(
            (member) => member.toLowerCase() === name.toLowerCase(),
          ),
        "Choose a unique name. Limit 16 staff.",
      );
      store.staff.push(name);
      event = "Added staff member " + name;
      break;
    }
    case "service": {
      const name = text(change.name, 48);
      check(
        store.services.length < 25 &&
          !store.services.some(
            (service) => service.name.toLowerCase() === name.toLowerCase(),
          ),
        "Choose a unique service. Limit 25 services.",
      );
      store.services.push({ name, price: amount(change.price) });
      event = "Added service " + name;
      break;
    }
    case "customer": {
      const email = text(change.email, 100).toLowerCase();
      const name = text(change.name);
      check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "Enter a valid email.");
      check(
        !store.people.some(
          (person) => person.id !== change.id && person.email === email,
        ),
        "This email already has a customer record.",
      );
      const fields = { email, name, notes: text(change.notes, 500, 0) };
      if (change.id) Object.assign(find(store.people, change.id), fields);
      else store.people.unshift({ id, ...fields });
      event = (change.id ? "Updated " : "Added ") + name;
      break;
    }
    case "product": {
      const fields = {
        name: text(change.name),
        price: amount(change.price),
        stock: amount(change.stock, 9999, 0),
      };
      check(
        !store.products.some(
          (product) =>
            product.id !== change.id &&
            product.name.toLowerCase() === fields.name.toLowerCase(),
        ),
        "Use a unique product name.",
      );
      if (change.id) Object.assign(find(store.products, change.id), fields);
      else store.products.unshift({ id, ...fields });
      event = (change.id ? "Updated " : "Added ") + fields.name;
      break;
    }
    case "booking": {
      check(!store.paused, "Bookings are paused for this business.");
      const person = find(store.people, change.client);
      const service = store.services.find(
        (item) => item.name === change.service,
      );
      check(
        service && store.staff.includes(change.staff),
        "Choose a service and team member.",
      );
      check(
        typeof change.day === "string" &&
          /^\d{4}-\d\d-\d\d$/.test(change.day) &&
          change.day >= day() &&
          change.day <= day(365) &&
          Number.isFinite(Date.parse(change.day)) &&
          new Date(change.day).toISOString().slice(0, 10) === change.day &&
          times.includes(change.time),
        "Select a valid day and time in the next year.",
      );
      check(
        isSlotAvailable(
          store,
          change.staff,
          change.day,
          change.time,
          change.id,
        ),
        "That time is unavailable. Choose a different hour.",
      );
      const fields = {
        day: change.day,
        time: change.time,
        staff: change.staff,
        client: change.client,
        service: service.name,
        price: service.price,
      };
      if (change.id) {
        const booking = find(store.bookings, change.id);
        check(
          booking.status === "Scheduled",
          "Only upcoming bookings can be changed.",
        );
        Object.assign(booking, fields);
      } else store.bookings.unshift({ ...fields, id, status: "Scheduled" });
      event =
        (change.id ? "Changed " : "Booked ") +
        service.name +
        " for " +
        person.name;
      break;
    }
    case "status": {
      const booking = find(store.bookings, change.id);
      check(
        booking.status === "Scheduled" &&
          (change.status === "Cancelled" || change.status === "Completed"),
        "This session is already closed.",
      );
      booking.status = change.status;
      if (change.status === "Completed") booking.paid = day();
      event =
        change.status +
        " " +
        booking.service +
        " for " +
        find(store.people, booking.client).name;
      break;
    }
    case "order": {
      check(!store.paused, "Orders are paused for this business.");
      const client = find(store.people, change.client);
      check(
        change.cart &&
          typeof change.cart === "object" &&
          !Array.isArray(change.cart) &&
          Object.keys(change.cart).length > 0,
        "Add an item to the order.",
      );
      const items = Object.entries(change.cart).map(([productId, count]) => {
        const product = find(store.products, productId);
        const quantity = amount(count, 9999);
        check(
          product.stock >= quantity,
          "Insufficient stock for " + product.name + ".",
        );
        product.stock -= quantity;
        return { name: product.name, quantity, price: product.price };
      });
      const total = items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      );
      store.orders.unshift({ id, client: client.id, day: day(), items, total });
      event = "Fulfilled " + money(total) + " order for " + client.name;
      break;
    }
    default:
      throw Error("Unknown operation.");
  }
  store.history.unshift({ event, when: new Date().toISOString() });
  store.history = store.history.slice(0, 80);
  check(
    JSON.stringify(next).length < 240_000,
    "Demo capacity reached. Reset this business from Administration.",
  );
  return next;
}
