import { revalidatePath, revalidateTag } from "next/cache";

export interface StorefrontChangeEvent {
  version: number;
  reason?: string;
}

type Listener = (event: StorefrontChangeEvent) => void;

interface LiveSyncState {
  version: number;
  listeners: Set<Listener>;
}

const globalForLiveSync = globalThis as unknown as {
  __ozelisLiveSync?: LiveSyncState;
};

function getState(): LiveSyncState {
  if (!globalForLiveSync.__ozelisLiveSync) {
    globalForLiveSync.__ozelisLiveSync = {
      version: Date.now(),
      listeners: new Set(),
    };
  }
  return globalForLiveSync.__ozelisLiveSync;
}

export function getStorefrontVersion(): number {
  return getState().version;
}

/**
 * Bumps the storefront version and notifies all connected SSE clients immediately.
 */
export function notifyStorefrontChange(reason?: string): number {
  const state = getState();
  const nextVersion = Math.max(Date.now(), state.version + 1);
  state.version = nextVersion;

  const payload: StorefrontChangeEvent = { version: nextVersion, reason };
  state.listeners.forEach((listener) => {
    try {
      listener(payload);
    } catch {
      // Ignore individual subscriber write errors
    }
  });

  return nextVersion;
}

export function subscribeStorefrontChanges(listener: Listener): () => void {
  const state = getState();
  state.listeners.add(listener);
  return () => {
    state.listeners.delete(listener);
  };
}

/**
 * Revalidates Next.js storefront caches for product/catalog changes and pushes a live-sync event.
 */
export function revalidateProductStorefront(slug?: string, reason = "product"): void {
  try {
    revalidateTag("products");
    revalidateTag("homepage");
    if (slug) {
      revalidateTag(`product-${slug}`);
      revalidatePath(`/products/${slug}`);
    }
    revalidatePath("/");
    revalidatePath("/products");
  } catch {
    // Ignore outside request context
  }
  notifyStorefrontChange(reason);
}
