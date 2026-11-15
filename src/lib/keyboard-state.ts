/**
 * The arithmetic behind making room for the on-screen keyboard.
 *
 * Kept apart from the React Native listener in `keyboard-inset` so the rules can be
 * checked without a device: what the form gives up to the keyboard, and what a footer
 * pinned to the bottom still owes the gesture bar once the keyboard has covered it.
 */

/**
 * How much padding the bottom of a form needs so the keyboard covers none of it.
 *
 * This is the keyboard's own height. The screen it pads reaches the bottom of the
 * display, so the keyboard hides exactly that much of it — no safe-area arithmetic
 * belongs here, because the keyboard is drawn over the gesture bar, not above it.
 */
export function keyboardPadding(keyboardHeight: number): number {
  return Math.max(keyboardHeight, 0);
}

/**
 * What a footer pinned to the bottom of the screen owes the safe area.
 *
 * Nothing, while the keyboard is up: the keyboard already covers the gesture bar, and
 * counting it again would lift the footer a gesture bar's height higher than the
 * keyboard actually hides, leaving a visible gap under the button.
 */
export function footerSafeAreaInset(
  keyboardHeight: number,
  safeAreaBottom: number,
): number {
  return keyboardHeight > 0 ? 0 : safeAreaBottom;
}
