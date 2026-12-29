import { NexMark, ThemeToggle } from "../shared";
export default function Guide() {
  return (
    <main className="guide">
      <header className="betweenGuide">
        <a href="?view=nexora">
          <NexMark /> Nexora
        </a>
        <ThemeToggle />
      </header>
      <h1>Workspace API</h1>
      <p>
        The hosted demo uses a signed-in workspace. Each visitor gets two
        fictional businesses and a single revision number. The GitHub Pages
        edition uses the same change rules in browser storage, so it works
        without an API server.
      </p>
      <h2>Read the workspace</h2>
      <code>GET /api/workspace</code>
      <p>
        Returns the current revision and a data object with a stores array. Each
        store holds people, services, staff, products, bookings, orders and
        recent activity. Requests without an authenticated identity receive only
        a flag for device storage.
      </p>
      <h2>Save one change</h2>
      <code>POST /api/workspace</code>
      <p>
        Send JSON from the same origin with the header <b>X-Nexora: 1</b>.
        Supply the latest revision, business index (0 or 1) and one change. For
        example, this creates a sample customer in a fresh workspace.
      </p>
      <pre>
        {JSON.stringify(
          {
            revision: 0,
            index: 0,
            change: {
              type: "customer",
              name: "Rae Green",
              email: "rae@example.com",
              notes: "Prefers Fridays.",
            },
          },
          null,
          2,
        )}
      </pre>
      <p>
        The server returns the updated workspace and increments the revision.
        Prices use integer US cents. Booking times use a 24-hour clock in Addis
        Ababa.
      </p>
      <h2>Change types</h2>
      {[
        [
          "customer",
          "Use name, email and notes. Include id to edit. Emails must be unique within a business.",
        ],
        [
          "booking",
          "Use client (customer ID), staff name, service name, day (YYYY-MM-DD) and time (HH:mm). Include id to reschedule. Slots last an hour.",
        ],
        [
          "status",
          "Send a booking id and a status of Completed or Cancelled. Only scheduled sessions can be closed.",
        ],
        ["product", "Use name, price and stock. Include id to edit."],
        [
          "order",
          "Use client and a cart mapping product IDs to positive quantities. Unit prices come from the current catalog.",
        ],
        [
          "staff / service",
          "Both take a name. A service also requires a price.",
        ],
        [
          "pause / reset",
          "Pause toggles the selected storefront. Reset replaces that business with fresh sample data.",
        ],
      ].map(([name, body]) => (
        <section key={name}>
          <h3>{name}</h3>
          <p>{body}</p>
        </section>
      ))}
      <h2>Handling conflicts</h2>
      <p>
        A conditional SQL update compares the visitor ID and revision. A stale
        write returns HTTP 409 and the latest data. Review the new availability
        or stock before submitting again. HTTP 422 indicates an invalid change.
        A missing session returns 401 on writes.
      </p>
      <a className="lineLink" href="./">
        Abi Tena · Portfolio
      </a>
    </main>
  );
}
