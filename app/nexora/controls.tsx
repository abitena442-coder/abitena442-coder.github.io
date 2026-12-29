import { Minus, Plus, Search } from "lucide-react";
import type { Product } from "../../lib/nexora";

export function SearchBox({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="lookup">
      <Search size={18} />
      <input
        type="search"
        value={value}
        placeholder={label}
        aria-label={label}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export type Cart = Record<string, number>;
export type Adjust = (product: Product, delta: number) => void;

export function Quantity({
  product,
  count,
  adjust,
}: {
  product: Product;
  count: number;
  adjust: Adjust;
}) {
  return (
    <div className="counter">
      <button
        type="button"
        aria-label={"Remove " + product.name}
        onClick={() => adjust(product, -1)}
      >
        <Minus />
      </button>
      <b>{count}</b>
      <button
        type="button"
        aria-label={"Add another " + product.name}
        disabled={count >= product.stock}
        onClick={() => adjust(product, 1)}
      >
        <Plus />
      </button>
    </div>
  );
}

export function matches(query: string, ...fields: string[]) {
  const term = query.trim().toLowerCase();
  return fields.some((value) => value.toLowerCase().includes(term));
}
