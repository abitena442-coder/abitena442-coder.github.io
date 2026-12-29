import { day, times, money } from "../../lib/format";
import { useState } from "react";
import {
  isSlotAvailable,
  type Store,
  type Change,
  type Booking,
  type Customer,
  type Product,
} from "../../lib/nexora";

export type Save = (change: Change) => void;

export function PersonSelect({
  store,
  value,
}: {
  store: Store;
  value?: string;
}) {
  return (
    <label>
      Customer
      <select name="client" defaultValue={value} required>
        {store.people.map((person) => (
          <option key={person.id} value={person.id}>
            {person.name} · {person.email}
          </option>
        ))}
      </select>
    </label>
  );
}

export function BookingForm({
  store,
  record,
  customer,
  save,
}: {
  store: Store;
  record?: Booking;
  customer?: string;
  save: Save;
}) {
  const [date, setDate] = useState(record?.day || day(1));
  const [staff, setStaff] = useState(record?.staff || store.staff[0]);
  const [time, setTime] = useState(record?.time || "");
  const slots = times.filter((t) =>
    isSlotAvailable(store, staff, date, t, record?.id),
  );
  const current = slots.includes(time) ? time : slots[0] || "";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        save({
          type: "booking",
          id: record?.id,
          client: String(form.get("client")),
          service: String(form.get("service")),
          staff,
          day: date,
          time: current,
        });
      }}
    >
      <PersonSelect store={store} value={record?.client || customer} />
      <label>
        Service · 60 minutes
        <select required name="service" defaultValue={record?.service}>
          {store.services.map((service) => (
            <option key={service.name} value={service.name}>
              {service.name} · {money(service.price)}
            </option>
          ))}
        </select>
      </label>
      <div className="pair">
        <label>
          Staff
          <select value={staff} onChange={(e) => setStaff(e.target.value)}>
            {store.staff.map((member) => (
              <option key={member}>{member}</option>
            ))}
          </select>
        </label>
        <label>
          Date
          <input
            type="date"
            required
            min={day()}
            max={day(365)}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
      </div>
      <fieldset>
        <legend>Time · Addis Ababa (EAT)</legend>
        <div className="slots">
          {times.map((t) => (
            <button
              key={t}
              type="button"
              disabled={!slots.includes(t)}
              aria-pressed={current === t}
              onClick={() => setTime(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </fieldset>
      {!current && (
        <p>Choose a different day or staff member for available hours.</p>
      )}
      <button className="solid" disabled={!current || store.paused}>
        {record ? "Save changes" : "Confirm booking"}
      </button>
    </form>
  );
}

export function CustomerForm({
  person,
  save,
}: {
  person?: Customer;
  save: Save;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        save({
          type: "customer",
          id: person?.id,
          name: String(form.get("name")),
          email: String(form.get("email")),
          notes: String(form.get("notes")),
        });
      }}
    >
      <p className="sub">Use fictional details for this demo.</p>
      <label>
        Full name
        <input
          required
          name="name"
          defaultValue={person?.name}
          maxLength={64}
          placeholder="Noa Hayes"
        />
      </label>
      <label>
        Email
        <input
          required
          type="email"
          name="email"
          defaultValue={person?.email}
          maxLength={100}
          placeholder="noa@example.com"
        />
      </label>
      <label>
        Notes
        <textarea
          rows={3}
          maxLength={500}
          name="notes"
          defaultValue={person?.notes}
        />
      </label>
      <button className="solid">Save customer</button>
    </form>
  );
}

export function ItemForm({
  product,
  kind,
  save,
}: {
  product?: Product;
  kind: "product" | "staff" | "service";
  save: Save;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget),
          name = String(form.get("name")),
          price = Math.round(Number(form.get("price")) * 100);
        if (kind === "product")
          save({
            type: kind,
            name,
            price,
            stock: Number(form.get("stock")),
            id: product?.id,
          });
        else if (kind === "service") save({ type: kind, name, price });
        else save({ type: kind, name });
      }}
    >
      <label>
        Name
        <input
          required
          name="name"
          maxLength={kind === "staff" ? 36 : kind === "service" ? 48 : 64}
          defaultValue={product?.name}
        />
      </label>
      {kind !== "staff" && (
        <label>
          {kind === "service" ? "Hourly rate" : "Unit price"} (USD)
          <input
            required
            name="price"
            type="number"
            min="0.01"
            max="100000"
            step="0.01"
            defaultValue={product ? product.price / 100 : undefined}
          />
        </label>
      )}
      {kind === "product" && (
        <label>
          In stock
          <input
            type="number"
            required
            name="stock"
            min="0"
            max="9999"
            defaultValue={product?.stock}
          />
        </label>
      )}
      <button className="solid">
        Save {kind === "staff" ? "staff member" : kind}
      </button>
    </form>
  );
}
