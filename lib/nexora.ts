// Shared by the hosted API and the browser-only GitHub Pages distribution.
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
export type Envelope = { data: Workspace; revision: number; device?: boolean };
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
export const times = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
];
export const day = (offset = 0) =>
  new Date(Date.now() + 10800000 + offset * 86400000)
    .toISOString()
    .slice(0, 10);
export const pretty = (value: string) =>
  new Date(value + "T12:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
export const money = (cents: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 ? 2 : 0,
  }).format(cents / 100);
export const paidRows = (s: Store) =>
  [
    ...s.orders.map((o) => ({
      date: o.day,
      source: "Order",
      ref: o.id,
      amount: o.total,
      client: o.client,
    })),
    ...s.bookings
      .filter((b) => b.status === "Completed")
      .map((b) => ({
        date: b.paid || b.day,
        source: "Booking",
        ref: b.id,
        amount: b.price,
        client: b.client,
      })),
  ].sort((a, b) => b.date.localeCompare(a.date));

function sample(second: boolean): Store {
  const names = second
    ? ["Maya Park", "Samira Ali", "Alex Moss", "Jay Cooper", "Sara Kim"]
    : [
        "Noa Hayes",
        "Mika Bekele",
        "Lena Park",
        "Eli Rhodes",
        "Maya Chen",
        "Jon Bell",
        "Amina Ali",
        "Lin West",
      ];
  const people = names.map((name, i) => ({
    id: "c" + i,
    name,
    email: name.split(" ")[0].toLowerCase() + "@example.com",
    notes: i === 0 ? "Prefers morning appointments." : "",
  }));
  const staff = second ? ["Jules", "Tina"] : ["Sara", "Dani", "Noah"];
  const services = (
    second
      ? ["Wheel throwing", "Glazing lesson", "Open studio"]
      : ["Portrait session", "Product shoot", "Studio rental"]
  ).map((name, i) => ({
    name,
    price: (second ? [6500, 5500, 3000] : [12500, 21000, 9000])[i],
  }));
  const products = (
    second
      ? ["Glazed cup", "Stoneware bowl", "Clay kit", "Tool set"]
      : ["Fine art print", "Oak frame", "Photo album", "Gift box"]
  ).map((name, i) => ({
    name,
    price: (second ? [1800, 3200, 2300, 1200] : [2500, 4200, 6000, 1500])[i],
    stock: [26, 12, 8, 18][i],
    id: "p" + i,
  }));
  const bookings: Booking[] = Array.from(
    { length: second ? 13 : 26 },
    (_, i) => {
      const off = i < 6 ? i + 1 : -1 - Math.floor((i - 6) * 1.4);
      const svc = services[i % 3];
      return {
        id: "b" + i,
        client: people[i % people.length].id,
        staff: staff[i % staff.length],
        service: svc.name,
        price: svc.price,
        day: day(off),
        time: times[(i * 4 + 1) % 9],
        status: off > 0 ? "Scheduled" : "Completed",
      };
    },
  );
  const orders = Array.from({ length: second ? 17 : 35 }, (_, i) => {
    const p = products[(i * 7 + 1) % 4],
      quantity = 1 + (i % 3);
    return {
      id: "o" + i,
      client: people[i % people.length].id,
      items: [{ name: p.name, price: p.price, quantity }],
      day: day(-Math.floor(i * 0.8)),
      total: p.price * quantity,
    };
  });
  return {
    name: second ? "Form Ceramics" : "Northlight Studio",
    people,
    staff,
    services,
    products,
    bookings,
    orders,
    history: [
      { when: new Date().toISOString(), event: "Sample workspace created" },
    ],
    paused: false,
  };
}
export const seed = (): Workspace => ({
  stores: [sample(false), sample(true)],
});
export function free(
  s: Store,
  staff: string,
  date: string,
  time: string,
  except?: string,
) {
  return (
    Date.parse(date + "T" + time + ":00+03:00") > Date.now() &&
    !s.bookings.some(
      (b) =>
        b.id !== except &&
        b.status !== "Cancelled" &&
        b.staff === staff &&
        b.day === date &&
        b.time === time,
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
function amount(n: number, max = 10000000, min = 1) {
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
export function apply(
  data: Workspace,
  index: number,
  change: Change,
): Workspace {
  check(Number.isInteger(index) && !!data.stores[index], "Select a business.");
  check(change && typeof change === "object", "Missing action.");
  const next = structuredClone(data),
    s = next.stores[index],
    c = change;
  let event = "";
  const id = crypto.randomUUID();
  switch (c.type) {
    case "reset":
      next.stores[index] = sample(index === 1);
      return next;
    case "pause":
      s.paused = !s.paused;
      event = s.paused ? "Storefront paused" : "Storefront reopened";
      break;
    case "staff": {
      const name = text(c.name, 36);
      check(
        s.staff.length < 16 &&
          !s.staff.some((n) => n.toLowerCase() === name.toLowerCase()),
        "Choose a unique name. Limit 16 staff.",
      );
      s.staff.push(name);
      event = "Added staff member " + name;
      break;
    }
    case "service": {
      const name = text(c.name, 48);
      check(
        s.services.length < 25 &&
          !s.services.some((n) => n.name.toLowerCase() === name.toLowerCase()),
        "Choose a unique service. Limit 25 services.",
      );
      s.services.push({ name, price: amount(c.price) });
      event = "Added service " + name;
      break;
    }
    case "customer": {
      const email = text(c.email, 100).toLowerCase(),
        name = text(c.name);
      check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "Enter a valid email.");
      check(
        !s.people.some((p) => p.id !== c.id && p.email === email),
        "This email already has a customer record.",
      );
      const fields = { email, name, notes: text(c.notes, 500, 0) };
      if (c.id) Object.assign(find(s.people, c.id), fields);
      else s.people.unshift({ id, ...fields });
      event = (c.id ? "Updated " : "Added ") + name;
      break;
    }
    case "product": {
      const fields = {
        name: text(c.name),
        price: amount(c.price),
        stock: amount(c.stock, 9999, 0),
      };
      check(
        !s.products.some(
          (p) =>
            p.id !== c.id && p.name.toLowerCase() === fields.name.toLowerCase(),
        ),
        "Use a unique product name.",
      );
      if (c.id) Object.assign(find(s.products, c.id), fields);
      else s.products.unshift({ id, ...fields });
      event = (c.id ? "Updated " : "Added ") + fields.name;
      break;
    }
    case "booking": {
      check(!s.paused, "Bookings are paused for this business.");
      const person = find(s.people, c.client),
        svc = s.services.find((v) => v.name === c.service);
      check(
        svc && s.staff.includes(c.staff),
        "Choose a service and team member.",
      );
      check(
        typeof c.day === "string" &&
          /^\d{4}-\d\d-\d\d$/.test(c.day) &&
          c.day >= day() &&
          c.day <= day(365) &&
          Number.isFinite(Date.parse(c.day)) &&
          new Date(c.day).toISOString().slice(0, 10) === c.day &&
          times.includes(c.time),
        "Select a valid day and time in the next year.",
      );
      check(
        free(s, c.staff, c.day, c.time, c.id),
        "That time is unavailable. Choose a different hour.",
      );
      const fields = {
        day: c.day,
        time: c.time,
        staff: c.staff,
        client: c.client,
        service: svc.name,
        price: svc.price,
      };
      if (c.id) {
        const b = find(s.bookings, c.id);
        check(
          b.status === "Scheduled",
          "Only upcoming bookings can be changed.",
        );
        Object.assign(b, fields);
      } else s.bookings.unshift({ ...fields, id, status: "Scheduled" });
      event =
        (c.id ? "Changed " : "Booked ") + svc.name + " for " + person.name;
      break;
    }
    case "status": {
      const b = find(s.bookings, c.id);
      check(
        b.status === "Scheduled" &&
          (c.status === "Cancelled" || c.status === "Completed"),
        "This session is already closed.",
      );
      b.status = c.status;
      if (c.status === "Completed") b.paid = day();
      event =
        c.status + " " + b.service + " for " + find(s.people, b.client).name;
      break;
    }
    case "order": {
      check(!s.paused, "Orders are paused for this business.");
      const client = find(s.people, c.client);
      check(
        c.cart &&
          typeof c.cart === "object" &&
          !Array.isArray(c.cart) &&
          Object.keys(c.cart).length > 0,
        "Add an item to the order.",
      );
      const items = Object.entries(c.cart).map(([key, q]) => {
        const product = find(s.products, key);
        const quantity = amount(q, 9999);
        check(
          product.stock >= quantity,
          "Insufficient stock for " + product.name + ".",
        );
        product.stock -= quantity;
        return { name: product.name, quantity, price: product.price };
      });
      const total = items.reduce((sum, p) => sum + p.price * p.quantity, 0);
      s.orders.unshift({ id, client: client.id, day: day(), items, total });
      event = "Fulfilled " + money(total) + " order for " + client.name;
      break;
    }
    default:
      throw Error("Unknown operation.");
  }
  s.history.unshift({ event, when: new Date().toISOString() });
  s.history = s.history.slice(0, 80);
  check(
    JSON.stringify(next).length < 240000,
    "Demo capacity reached. Reset this business from Administration.",
  );
  return next;
}
