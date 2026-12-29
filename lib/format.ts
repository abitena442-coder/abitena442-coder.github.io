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

const HOUR_MS = 60 * 60 * 1000;
const EAST_AFRICA_OFFSET = 3;

export const day = (offset = 0) =>
  new Date(Date.now() + (EAST_AFRICA_OFFSET + 24 * offset) * HOUR_MS)
    .toISOString()
    .slice(0, 10);

export const pretty = (value: string) =>
  new Date(value + "T12:00:00Z").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

const dollars = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const dollarsWithCents = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function money(cents: number) {
  const formatter = cents % 100 === 0 ? dollars : dollarsWithCents;
  return formatter.format(cents / 100);
}
