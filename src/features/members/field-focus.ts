/**
 * The order the keyboard's Next key walks through a member form.
 *
 * Only single-line fields take part. Notes is multiline, where Return inserts a line
 * break, and a return key that submitted instead would take that away — so it is left
 * out of the chain rather than given a key it should not have.
 *
 * The two forms lay their fields out differently, so each has its own order, and each
 * follows what the user sees down the screen rather than the shape of the API payload.
 * Keeping the orders here, as data, is what makes "intermediate fields get Next, the
 * last one gets Done" checkable without rendering anything.
 */

/** The fields Add Member walks through, in the order they appear on screen. */
export const ADD_MEMBER_FIELD_ORDER = ["name", "miLifestyleId", "phoneNumber"] as const;

/** Edit Member puts the phone number beside the name, and the ID in the next section. */
export const EDIT_MEMBER_FIELD_ORDER = ["name", "phoneNumber", "miLifestyleId"] as const;

export type AddMemberField = (typeof ADD_MEMBER_FIELD_ORDER)[number];
export type EditMemberField = (typeof EDIT_MEMBER_FIELD_ORDER)[number];

/**
 * The field the Next key should move to, or null when there is nowhere to go — either
 * because `field` is the last in the chain, or because it is not part of one.
 */
export function nextField<F extends string>(order: readonly F[], field: F): F | null {
  const index = order.indexOf(field);
  if (index === -1) return null;
  return order[index + 1] ?? null;
}

/**
 * Which return key a field should show.
 *
 * A field only promises Next while something actually follows it. A field outside the
 * chain gets Done, so the keyboard never offers a hop that nothing would answer.
 */
export function returnKeyFor<F extends string>(
  order: readonly F[],
  field: F,
): "next" | "done" {
  return nextField(order, field) === null ? "done" : "next";
}
