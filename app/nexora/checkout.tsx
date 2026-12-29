import type { Order, Store } from "../../lib/nexora";
import { money, pretty } from "../../lib/format";
import { Quantity, type Adjust, type Cart } from "./controls";
import { PersonSelect, type Save } from "./forms";

type CheckoutProps = {
  store: Store;
  cart: Cart;
  adjust: Adjust;
  save: Save;
};

export function Checkout({ store, cart, adjust, save }: CheckoutProps) {
  const items = store.products.filter((product) => cart[product.id]);
  if (!items.length)
    return <p>Your cart is empty. Add an item from the shop.</p>;
  const total = items.reduce(
    (sum, product) => sum + product.price * cart[product.id],
    0,
  );
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const client = String(new FormData(event.currentTarget).get("client"));
        save({ type: "order", client, cart });
      }}
    >
      <PersonSelect store={store} />
      {items.map((product) => (
        <div className="record" key={product.id}>
          <div>
            {product.name}
            <small>{money(product.price * cart[product.id])}</small>
          </div>
          <Quantity
            product={product}
            count={cart[product.id]}
            adjust={adjust}
          />
        </div>
      ))}
      <p className="sub">
        This demo reduces stock and records the sale without charging a card.
      </p>
      <button className="solid" disabled={store.paused}>
        Place sample order · {money(total)}
      </button>
    </form>
  );
}

export function Receipt({ store, order }: { store: Store; order: Order }) {
  const customer = store.people.find((person) => person.id === order.client);
  return (
    <>
      <p>
        {customer?.name ?? "Customer"} · {pretty(order.day)}
      </p>
      {order.items.map((item) => (
        <div className="record" key={item.name}>
          {item.name} × {item.quantity}
          <b>{money(item.price * item.quantity)}</b>
        </div>
      ))}
      <h3>Total · {money(order.total)}</h3>
    </>
  );
}
