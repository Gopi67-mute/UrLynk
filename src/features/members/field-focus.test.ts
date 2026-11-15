import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ADD_MEMBER_FIELD_ORDER,
  EDIT_MEMBER_FIELD_ORDER,
  nextField,
  returnKeyFor,
} from "./field-focus.ts";

// The Next key used to dismiss the keyboard instead of moving on (QA defect D2), so
// what these pin down is that every field but the last hands focus to the next one.

test("Next moves forward through the Add Member chain", () => {
  assert.equal(nextField(ADD_MEMBER_FIELD_ORDER, "name"), "miLifestyleId");
  assert.equal(nextField(ADD_MEMBER_FIELD_ORDER, "miLifestyleId"), "phoneNumber");
});

test("Next moves forward through the Edit Member chain", () => {
  assert.equal(nextField(EDIT_MEMBER_FIELD_ORDER, "name"), "phoneNumber");
  assert.equal(nextField(EDIT_MEMBER_FIELD_ORDER, "phoneNumber"), "miLifestyleId");
});

test("the last field has nowhere to move on to", () => {
  assert.equal(nextField(ADD_MEMBER_FIELD_ORDER, "phoneNumber"), null);
  assert.equal(nextField(EDIT_MEMBER_FIELD_ORDER, "miLifestyleId"), null);
});

test("a field outside the chain does not move focus", () => {
  assert.equal(nextField(ADD_MEMBER_FIELD_ORDER, "notes" as "name"), null);
});

test("intermediate fields show Next and the last shows Done", () => {
  assert.equal(returnKeyFor(ADD_MEMBER_FIELD_ORDER, "name"), "next");
  assert.equal(returnKeyFor(ADD_MEMBER_FIELD_ORDER, "miLifestyleId"), "next");
  assert.equal(returnKeyFor(ADD_MEMBER_FIELD_ORDER, "phoneNumber"), "done");

  assert.equal(returnKeyFor(EDIT_MEMBER_FIELD_ORDER, "name"), "next");
  assert.equal(returnKeyFor(EDIT_MEMBER_FIELD_ORDER, "phoneNumber"), "next");
  assert.equal(returnKeyFor(EDIT_MEMBER_FIELD_ORDER, "miLifestyleId"), "done");
});

test("every field in an order is reachable by walking from the first", () => {
  for (const order of [ADD_MEMBER_FIELD_ORDER, EDIT_MEMBER_FIELD_ORDER]) {
    const walked: string[] = [order[0]];
    let current: string | null = order[0];
    while (current) {
      current = nextField(order as readonly string[], current);
      if (current) walked.push(current);
    }
    assert.deepEqual(walked, [...order]);
  }
});

test("Notes is deliberately not part of either chain", () => {
  // It is multiline: Return has to stay a line break there.
  assert.ok(!(ADD_MEMBER_FIELD_ORDER as readonly string[]).includes("notes"));
  assert.ok(!(EDIT_MEMBER_FIELD_ORDER as readonly string[]).includes("notes"));
});
