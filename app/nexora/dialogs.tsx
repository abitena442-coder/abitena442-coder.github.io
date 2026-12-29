import type {
  Booking,
  Customer,
  Order,
  Product,
  Store,
} from "../../lib/nexora";
import { money } from "../../lib/format";
import { Modal } from "../shared";
import { BookingForm, CustomerForm, ItemForm, type Save } from "./forms";
import { CustomerProfile } from "./customers";
import { SessionDetails } from "./bookings";
import { Checkout, Receipt } from "./checkout";
import type { Adjust, Cart } from "./controls";

export type Panel =
  | { kind: "booking"; booking?: Booking; customer?: Customer }
  | { kind: "session" | "finish" | "cancel"; booking: Booking }
  | { kind: "customer"; customer?: Customer }
  | { kind: "profile"; customer: Customer }
  | { kind: "product"; product?: Product }
  | { kind: "order"; order: Order }
  | { kind: "staff" | "service" | "reset" | "cart" };

export type OpenDialog = (panel: Panel) => void;

type ContentProps = {
  panel: Panel;
  store: Store;
  open: OpenDialog;
  save: Save;
  cart: Cart;
  adjust: Adjust;
};

const titles = {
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

function titleFor(panel: Panel) {
  if (panel.kind === "booking" && panel.booking) return "Edit booking";
  if (panel.kind === "customer" && panel.customer) return "Edit customer";
  if (panel.kind === "product" && panel.product) return "Edit product";
  return titles[panel.kind];
}

function DialogContent({
  panel,
  store,
  save,
  open,
  cart,
  adjust,
}: ContentProps) {
  switch (panel.kind) {
    case "booking":
      return (
        <BookingForm
          store={store}
          record={panel.booking}
          customer={panel.customer?.id}
          save={save}
        />
      );
    case "customer":
      return <CustomerForm person={panel.customer} save={save} />;
    case "product":
      return <ItemForm kind="product" product={panel.product} save={save} />;
    case "staff":
    case "service":
      return <ItemForm kind={panel.kind} save={save} />;
    case "profile":
      return (
        <CustomerProfile customer={panel.customer} store={store} open={open} />
      );
    case "session":
      return (
        <SessionDetails booking={panel.booking} store={store} open={open} />
      );
    case "order":
      return <Receipt order={panel.order} store={store} />;
    case "cart":
      return <Checkout store={store} cart={cart} adjust={adjust} save={save} />;
    case "reset":
      return (
        <>
          <p>
            Replace all your demo changes at {store.name} with fresh sample
            data? The other business will keep its current records.
          </p>
          <button className="solid" onClick={() => save({ type: "reset" })}>
            Reset {store.name}
          </button>
        </>
      );
    case "finish":
    case "cancel": {
      const { booking } = panel;
      const completing = panel.kind === "finish";
      const customer = store.people.find(
        (person) => person.id === booking.client,
      );
      return (
        <>
          <p>
            {completing
              ? "Record " +
                money(booking.price) +
                " as a completed sample sale today."
              : "Release this time for another booking."}{" "}
            This closes the session for {customer?.name ?? "this customer"}.
          </p>
          <button
            className="solid"
            onClick={() =>
              save({
                type: "status",
                id: booking.id,
                status: completing ? "Completed" : "Cancelled",
              })
            }
          >
            {completing ? "Mark completed" : "Confirm cancellation"}
          </button>
        </>
      );
    }
  }
}

type DialogProps = ContentProps & {
  close: () => void;
  busy: boolean;
  error: string;
};

export function WorkspaceDialog({
  close,
  busy,
  error,
  ...content
}: DialogProps) {
  return (
    <Modal
      key={content.panel.kind}
      title={titleFor(content.panel)}
      close={() => {
        if (!busy) close();
      }}
    >
      <fieldset disabled={busy} className="dialogBody">
        <DialogContent {...content} />
      </fieldset>
      {error && (
        <p role="alert" className="err">
          {error}
        </p>
      )}
    </Modal>
  );
}
