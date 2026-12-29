import type { Booking, Store, Workspace } from "./nexora";
import { day, times } from "./format";

export function sampleStore(index: number): Store {
  const ceramics = index === 1;
  const names = ceramics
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
  const staff = ceramics ? ["Jules", "Tina"] : ["Sara", "Dani", "Noah"];
  const services = (
    ceramics
      ? ["Wheel throwing", "Glazing lesson", "Open studio"]
      : ["Portrait session", "Product shoot", "Studio rental"]
  ).map((name, i) => ({
    name,
    price: (ceramics ? [6500, 5500, 3000] : [12500, 21000, 9000])[i],
  }));
  const products = (
    ceramics
      ? ["Glazed cup", "Stoneware bowl", "Clay kit", "Tool set"]
      : ["Fine art print", "Oak frame", "Photo album", "Gift box"]
  ).map((name, i) => ({
    name,
    price: (ceramics ? [1800, 3200, 2300, 1200] : [2500, 4200, 6000, 1500])[i],
    stock: [26, 12, 8, 18][i],
    id: "product" + i,
  }));
  const bookings: Booking[] = Array.from(
    { length: ceramics ? 13 : 26 },
    (_, i) => {
      const offset = i < 6 ? i + 1 : -1 - Math.floor((i - 6) * 1.4);
      const service = services[i % services.length];
      return {
        id: "b" + i,
        client: people[i % people.length].id,
        staff: staff[i % staff.length],
        service: service.name,
        price: service.price,
        day: day(offset),
        time: times[(i * 4 + 1) % times.length],
        status: offset > 0 ? "Scheduled" : "Completed",
      };
    },
  );
  const orders = Array.from({ length: ceramics ? 17 : 35 }, (_, i) => {
    const product = products[(i * 7 + 1) % products.length];
    const quantity = 1 + (i % 3);
    return {
      id: "o" + i,
      client: people[i % people.length].id,
      items: [{ name: product.name, price: product.price, quantity }],
      day: day(-Math.floor(i * 0.8)),
      total: product.price * quantity,
    };
  });
  return {
    name: ceramics ? "Form Ceramics" : "Northlight Studio",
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
export const createWorkspace = (): Workspace => ({
  stores: [sampleStore(0), sampleStore(1)],
});
