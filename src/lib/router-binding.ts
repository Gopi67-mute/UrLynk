/**
 * A slot holding whichever instance of something is currently mounted.
 *
 * It exists for one awkward case: two React roots alive at the same time. On Android a
 * display-density or font-scale change recreates the Activity, and React Native starts
 * the replacement surface *before* it tears the old one down — measured on this app at
 * 53ms of overlap. The process, and so every module-level value, survives throughout.
 *
 * The naive version of this slot — set on mount, clear on unmount — is wrong in exactly
 * that window. The incoming root binds itself, then the outgoing root's cleanup runs and
 * clears the slot, leaving nothing bound even though a root is mounted and on screen.
 *
 * So releasing is conditional: a holder may only clear the slot while it is still the
 * one in it. A late cleanup from a root that has already been replaced does nothing.
 * That makes the result independent of which order the two roots happen to run in.
 */

export type LiveSlot<T> = {
  /** Put `instance` in the slot. The returned function releases it, if it is still held. */
  bind: (instance: T) => () => void;
  /** Whatever is currently mounted, or null when nothing is. */
  get: () => T | null;
};

export function createLiveSlot<T>(): LiveSlot<T> {
  let held: T | null = null;

  return {
    bind(instance: T) {
      held = instance;
      return () => {
        // The identity check is the whole point: a stale holder must not clear a slot
        // that something newer has already taken over.
        if (held === instance) held = null;
      };
    },
    get: () => held,
  };
}
