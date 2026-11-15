/**
 * How much of the screen the on-screen keyboard is covering, in pixels.
 *
 * React Native's `KeyboardAvoidingView` works this out by measuring itself and
 * comparing that with where the keyboard starts. That holds on a screen that fills the
 * window — the sign-in screen uses it and is fine — but not on one under a navigation
 * header: there `measureInWindow` reports the view's own box rather than its place on
 * the display, so the padding comes out short by the height of the header and the
 * keyboard still covers the bottom of the form. On this app's Android build that was
 * QA defect D1, measured at 544px of padding where the keyboard was 786px tall.
 *
 * Asking the keyboard directly avoids the measurement entirely: `endCoordinates.height`
 * is the keyboard's own height, which is exactly what a screen reaching the bottom of
 * the display has to give up, whatever sits above it.
 *
 * The `Did` events rather than the `Will` ones: Android only emits `Will` on recent
 * versions, and only `Did` reports a settled height on every version this app supports.
 */

import { useEffect, useState } from "react";
import { Keyboard } from "react-native";

/** The keyboard's height while it is open, and 0 while it is closed. */
export function useKeyboardInset(): number {
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const shown = Keyboard.addListener("keyboardDidShow", (event) => {
      setHeight(event.endCoordinates.height);
    });
    const hidden = Keyboard.addListener("keyboardDidHide", () => {
      setHeight(0);
    });
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);

  return height;
}
