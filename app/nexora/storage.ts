import { apply, seed, type Envelope, type Change } from "../../lib/nexora";

const key = "abi-nexora-demo-v1";
function device(): Envelope {
  const raw = localStorage.getItem(key);
  if (raw) return JSON.parse(raw);
  const fresh = { revision: 0, data: seed(), device: true };
  localStorage.setItem(key, JSON.stringify(fresh));
  return fresh;
}
export async function load(): Promise<Envelope> {
  if (document.documentElement.hasAttribute("data-static")) return device();
  const res = await fetch("/api/workspace", { cache: "no-store" });
  if (!res.ok) throw Error("Workspace unavailable.");
  const body = await res.json();
  return body.device ? device() : body;
}
export async function commit(
  current: Envelope,
  index: number,
  change: Change,
  update: (value: Envelope) => void,
) {
  if (current.device) {
    const save = () => {
      const fresh = device();
      if (fresh.revision !== current.revision) {
        update(fresh);
        throw Error(
          "Updated in another tab. Check the new values before saving.",
        );
      }
      const next = {
        revision: current.revision + 1,
        data: apply(fresh.data, index, change),
        device: true,
      };
      localStorage.setItem(key, JSON.stringify(next));
      update(next);
    };
    if (navigator.locks) await navigator.locks.request(key, save);
    else save();
    return;
  }
  const res = await fetch("/api/workspace", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Nexora": "1" },
    body: JSON.stringify({ revision: current.revision, index, change }),
  });
  const body = await res.json();
  if (!res.ok) {
    if (body.latest) update(body.latest);
    throw Error(body.error || "Could not save.");
  }
  update(body);
}
