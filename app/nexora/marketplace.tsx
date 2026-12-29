import { useState } from "react";
import { Package, PenLine, ReceiptText } from "lucide-react";
import type { Store } from "../../lib/nexora";
import { money, pretty } from "../../lib/format";
import { NewBooking } from "./bookings";
import {
  Quantity,
  SearchBox,
  matches,
  type Cart,
  type Adjust,
} from "./controls";
import type { OpenDialog } from "./dialogs";

type Props = {
  store: Store;
  shop: boolean;
  cart: Cart;
  adjust: Adjust;
  open: OpenDialog;
};

export function Marketplace({ store, shop, cart, adjust, open }: Props) {
  const [query, setQuery] = useState("");
  const names = new Map(store.people.map((person) => [person.id, person.name]));
  const personName = (id: string) => names.get(id) ?? "Customer";
  const products = store.products.filter((product) =>
    matches(query, product.name),
  );
  const orders = store.orders.filter((order) =>
    matches(
      query,
      personName(order.client),
      ...order.items.map((item) => item.name),
    ),
  );

  return (
    <>
      {shop && (
        <section className="box">
          <div className="between">
            <h2>Book a service</h2>
            <NewBooking store={store} open={open} />
          </div>
          <p className="sub">
            Choose a sample customer at checkout. No payments are taken.
          </p>
          {store.services.map((service) => (
            <div key={service.name} className="record">
              <div>
                {service.name}
                <small>1 hour</small>
              </div>
              <b>{money(service.price)}</b>
            </div>
          ))}
        </section>
      )}

      <section className="box">
        <div className="between">
          <h2>{shop ? "Shop" : "Inventory"}</h2>
          <SearchBox label="Find products" value={query} onChange={setQuery} />
        </div>
        {products.map((product) => (
          <div key={product.id} className="record">
            <div className="rowName">
              <span className="badgeIcon">
                <Package />
              </span>
              <div>
                <b>{product.name}</b>
                <small>
                  {money(product.price)} · {product.stock} in stock
                </small>
              </div>
            </div>
            <div className="tools">
              {!shop && (
                <button
                  className="iconBtn"
                  onClick={() => open({ kind: "product", product })}
                  aria-label={"Edit " + product.name}
                >
                  <PenLine />
                </button>
              )}
              {cart[product.id] ? (
                <Quantity
                  product={product}
                  count={cart[product.id]}
                  adjust={adjust}
                />
              ) : (
                <button
                  className="outline"
                  onClick={() => adjust(product, 1)}
                  disabled={!product.stock || store.paused}
                >
                  {product.stock ? "Add to cart" : "Sold out"}
                </button>
              )}
            </div>
          </div>
        ))}
        {!products.length && <p className="empty">No matching products.</p>}
      </section>
      {!shop && (
        <section className="box">
          <div className="between">
            <h2>Fulfilled orders</h2>
            <span className="sub">{orders.length} orders</span>
          </div>
          {orders.map((order) => (
            <button
              key={order.id}
              className="record"
              onClick={() => open({ kind: "order", order })}
            >
              <div className="rowName">
                <ReceiptText />
                <div>
                  <b>{personName(order.client)}</b>
                  <small>
                    {pretty(order.day)} ·{" "}
                    {order.items
                      .map((product) => product.name + " × " + product.quantity)
                      .join(", ")}
                  </small>
                </div>
              </div>
              <b>{money(order.total)}</b>
            </button>
          ))}
        </section>
      )}
    </>
  );
}
