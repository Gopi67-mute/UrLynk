import assert from "node:assert/strict";
import { test } from "node:test";
import { footerSafeAreaInset, keyboardPadding } from "./keyboard-state.ts";

// QA defect D1: the keyboard covered the Save button and the fields below it, because
// nothing gave up any room for it.

test("a closed keyboard takes no room", () => {
  assert.equal(keyboardPadding(0), 0);
});

test("an open keyboard takes exactly its own height", () => {
  assert.equal(keyboardPadding(786), 786);
});

test("a negative height is treated as closed", () => {
  // Nothing should report one, but padding is never negative.
  assert.equal(keyboardPadding(-10), 0);
});

test("the footer keeps the safe area while the keyboard is closed", () => {
  assert.equal(footerSafeAreaInset(0, 48), 48);
});

test("the footer gives up the safe area while the keyboard is open", () => {
  // The keyboard is drawn over the gesture bar, so counting it twice would leave a
  // gap under the button.
  assert.equal(footerSafeAreaInset(786, 48), 0);
});

test("a device with no bottom safe area is unaffected either way", () => {
  assert.equal(footerSafeAreaInset(0, 0), 0);
  assert.equal(footerSafeAreaInset(786, 0), 0);
});
