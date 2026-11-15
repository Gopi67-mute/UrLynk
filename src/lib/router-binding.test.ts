import assert from "node:assert/strict";
import { test } from "node:test";
import { createLiveSlot } from "./router-binding.ts";

test("the slot is empty until something binds", () => {
  const slot = createLiveSlot<string>();
  assert.equal(slot.get(), null);
});

test("binding puts an instance in the slot", () => {
  const slot = createLiveSlot<string>();
  slot.bind("first");
  assert.equal(slot.get(), "first");
});

test("a holder can release itself", () => {
  const slot = createLiveSlot<string>();
  const release = slot.bind("first");
  release();
  assert.equal(slot.get(), null);
});

/*
 * The Android Activity-recreation case this slot exists for. React Native starts the
 * replacement surface before it destroys the old one, so the incoming root binds first
 * and the outgoing root's cleanup arrives afterwards. That late cleanup must not empty
 * the slot — doing so is what left expo-router's own shared router unbound, and the next
 * imperative navigation threw "The imperative router is unavailable before the first
 * render has finished."
 */
test("a stale release after a newer bind leaves the newer one in place", () => {
  const slot = createLiveSlot<string>();
  const releaseOld = slot.bind("old");
  slot.bind("new");

  releaseOld();

  assert.equal(slot.get(), "new");
});

test("the newer holder can still release itself afterwards", () => {
  const slot = createLiveSlot<string>();
  const releaseOld = slot.bind("old");
  const releaseNew = slot.bind("new");

  releaseOld();
  releaseNew();

  assert.equal(slot.get(), null);
});

// The other order — the old root tears down fully before the new one mounts — has to
// work too, and is what happens on an ordinary unmount.
test("a release followed by a fresh bind holds the fresh one", () => {
  const slot = createLiveSlot<string>();
  const releaseOld = slot.bind("old");

  releaseOld();
  slot.bind("new");

  assert.equal(slot.get(), "new");
});

test("instances are compared by identity, not by value", () => {
  const slot = createLiveSlot<{ id: string }>();
  const releaseOld = slot.bind({ id: "same" });
  slot.bind({ id: "same" });

  releaseOld();

  assert.deepEqual(slot.get(), { id: "same" });
  assert.notEqual(slot.get(), null);
});
