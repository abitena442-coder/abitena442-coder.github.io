import { useEffect, useState } from "react";
import { Plus, ShoppingCart, CheckCircle2 } from "lucide-react";
import { NexMark } from "../shared";
import { Navigation, activeSection } from "./navigation";
import type { Change, Envelope, Product } from "../../lib/nexora";
import { money } from "../../lib/format";
import { loadWorkspace, saveChange, StaleWorkspace } from "./storage";
import { WorkspaceDialog, type Panel } from "./dialogs";
import { Overview } from "./overview";
import { Bookings, NewBooking } from "./bookings";
import { Customers } from "./customers";
import { Marketplace } from "./marketplace";
import { Administration } from "./administration";
import { Report } from "./report";
import type { Cart } from "./controls";

function savedMessage(change: Change, workspace: Envelope, index: number) {
  switch (change.type) {
    case "order":
      return (
        "Sample order fulfilled · " +
        money(workspace.data.stores[index].orders[0].total)
      );
    case "booking":
      return "Booking confirmed";
    case "reset":
      return "Sample data restored";
    default:
      return "Changes saved";
  }
}

export default function Nexora() {
  const [state, setState] = useState<Envelope>();
  const [index, setIndex] = useState(0);
  const [[tab, title], setSection] = useState(activeSection);
  const [panel, setPanel] = useState<Panel>();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [cart, setCart] = useState<Cart>({});

  function open(next: Panel) {
    setError("");
    setPanel(next);
  }

  function close() {
    setError("");
    setPanel(undefined);
  }

  function load() {
    try {
      setState(loadWorkspace());
      setError("");
    } catch {
      setError("Could not open the demo. Allow browser storage and try again.");
    }
  }

  useEffect(() => {
    load();
    function navigate() {
      setSection(activeSection());
      setPanel(undefined);
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  async function save(change: Change) {
    if (!state || busy) return;
    setBusy(true);
    setError("");
    try {
      const next = await saveChange(state.revision, index, change);
      setState(next);
      if (change.type === "reset" || change.type === "order") setCart({});
      if (change.type === "product" && change.id) {
        const id = change.id;
        setCart((current) => {
          if (!current[id] || current[id] <= change.stock) return current;
          const updated = { ...current };
          if (change.stock > 0) updated[id] = change.stock;
          else delete updated[id];
          return updated;
        });
      }
      setPanel(undefined);
      setNotice(savedMessage(change, next, index));
    } catch (reason) {
      if (reason instanceof StaleWorkspace) {
        setState(reason.latest);
        setPanel(undefined);
        setCart({});
      }
      setError(reason instanceof Error ? reason.message : "Unable to save.");
    } finally {
      setBusy(false);
    }
  }

  function adjust(product: Product, delta: number) {
    setCart((current) => {
      const updated = { ...current };
      const count = Math.min(product.stock, (current[product.id] ?? 0) + delta);
      if (count > 0) updated[product.id] = count;
      else delete updated[product.id];
      return updated;
    });
  }

  if (!state)
    return (
      <main className="loading">
        <NexMark />
        {error ? (
          <>
            <p role="alert">{error}</p>
            <button onClick={load}>Try again</button>
          </>
        ) : (
          <span>Opening Nexora…</span>
        )}
        <a href="./">Portfolio</a>
      </main>
    );

  const store = state.data.stores[index];
  const shop = tab === "storefront";
  const cartCount = Object.values(cart).reduce((sum, count) => sum + count, 0);
  const screen = { store, open };
  return (
    <main className="nx">
      <Navigation
        tab={tab}
        stores={state.data.stores}
        index={index}
        busy={busy}
        onSwitch={(nextIndex) => {
          setIndex(nextIndex);
          setCart({});
          setNotice("");
          close();
        }}
      />
      <div className="desk" key={index}>
        <div className="nxStrip">
          <span>Demo · Saved in this browser · USD</span>
          <a href="./">Back to portfolio</a>
        </div>
        <header className="between nxTitle">
          <h1>{shop ? store.name : title}</h1>
          {(tab === "overview" || tab === "bookings") && (
            <NewBooking {...screen} />
          )}
          {tab === "customers" && (
            <button
              className="solid"
              onClick={() => open({ kind: "customer" })}
            >
              <Plus /> New customer
            </button>
          )}
          {tab === "marketplace" && (
            <button
              className="outline"
              onClick={() => open({ kind: "product" })}
            >
              <Plus /> Add product
            </button>
          )}
          {(shop || tab === "marketplace") && (
            <button
              className="solid"
              disabled={store.paused}
              onClick={() => open({ kind: "cart" })}
            >
              <ShoppingCart /> Cart ({cartCount})
            </button>
          )}
        </header>
        {error && !panel && (
          <p role="alert" className="err">
            {error}
          </p>
        )}
        {store.paused && (
          <p className="paused">
            This storefront is paused. Reopen it in{" "}
            <a href="#admin">Administration</a> to take orders or bookings.
          </p>
        )}
        {tab === "overview" && <Overview {...screen} />}
        {tab === "bookings" && <Bookings {...screen} />}
        {tab === "customers" && <Customers {...screen} />}
        {(shop || tab === "marketplace") && (
          <Marketplace
            key={tab}
            {...screen}
            cart={cart}
            adjust={adjust}
            shop={shop}
          />
        )}
        {tab === "analytics" && <Report store={store} full />}
        {tab === "admin" && (
          <Administration {...screen} busy={busy} save={save} />
        )}
        <div className="nxBottom">
          <span>Sample data · No payments or emails</span>
          <a href="?view=api-guide">API guide</a>
        </div>
      </div>
      {notice && (
        <div className="toast" role="status">
          <CheckCircle2 />
          {notice}
        </div>
      )}

      {panel && (
        <WorkspaceDialog
          {...screen}
          panel={panel}
          close={close}
          cart={cart}
          adjust={adjust}
          save={save}
          busy={busy}
          error={error}
        />
      )}
    </main>
  );
}
