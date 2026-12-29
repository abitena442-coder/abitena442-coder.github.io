import { applyChange, type Change, type Envelope } from "../../lib/nexora";
import { createWorkspace } from "../../lib/sample-data";

const storageKey = "abi-nexora-demo-v1";

export function loadWorkspace(): Envelope {
  const saved = localStorage.getItem(storageKey);
  if (saved !== null) return JSON.parse(saved);

  const initial = { revision: 0, data: createWorkspace() };
  localStorage.setItem(storageKey, JSON.stringify(initial));
  return initial;
}

export class StaleWorkspace extends Error {
  constructor(readonly latest: Envelope) {
    super(
      "Another tab saved changes first. Review the updated records and try again.",
    );
  }
}

export async function saveChange(
  revision: number,
  storeIndex: number,
  change: Change,
) {
  function write() {
    const current = loadWorkspace();
    if (current.revision !== revision) throw new StaleWorkspace(current);

    const next = {
      revision: revision + 1,
      data: applyChange(current.data, storeIndex, change),
    };
    localStorage.setItem(storageKey, JSON.stringify(next));
    return next;
  }

  // Read the revision inside the lock so two tabs can't both accept the same edit.
  if (navigator.locks) return navigator.locks.request(storageKey, write);
  return write();
}
