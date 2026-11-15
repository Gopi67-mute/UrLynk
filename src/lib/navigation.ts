import { useLayoutEffect } from "react";
import {
  router as sharedRouter,
  useRouter,
  type ImperativeRouter,
} from "expo-router";
import { createLiveSlot } from "./router-binding";
import type { PlacementSide } from "@/theme";

/**
 * Where the app can go, in one place.
 *
 * Two operations, used deliberately:
 *
 * - `push` for anything that stacks on top of the current screen — a member, a form.
 *   Each one adds exactly one level, so a single back press returns to where the user
 *   came from, however deep they have gone.
 * - `navigate` for the tab destinations, which are peers rather than a stack: tapping
 *   through to Team should switch to that tab, not pile a second copy of it on top.
 *
 * Every destination below goes through `nav()` rather than expo-router's exported
 * `router`, because on Android that shared object cannot be relied on after the Activity
 * has been recreated. See `useNavigationBinding`.
 */

/**
 * The router belonging to the currently mounted navigation tree.
 *
 * expo-router exports a single module-level `router` whose methods are swapped in place:
 * a navigation tree binds them when it mounts and resets them to a stub that throws when
 * it unmounts. That works for one tree at a time, which is the usual case.
 *
 * It is not the case on Android when a display-density or font-scale change recreates
 * the Activity. The JS context survives — same process, same modules — while React
 * Native starts the replacement surface before destroying the old one. Both trees are
 * briefly mounted (expo-router says so itself: "you have multiple navigation containers
 * consuming the shared imperative routing queue"), and the outgoing tree's cleanup runs
 * last. It resets the shared `router` unconditionally, so the app is left with a mounted,
 * visible navigation tree and a router that throws "The imperative router is unavailable
 * before the first render has finished" on the next tap.
 *
 * `useRouter()` returns a router bound to its own tree rather than to that shared object,
 * so holding the mounted tree's own router sidesteps the reset entirely. The slot's
 * identity check handles the overlap in either direction. See `router-binding.ts`.
 */
const mountedRouter = createLiveSlot<ImperativeRouter>();

/**
 * Keep the imperative helpers pointed at the navigation tree that is actually on screen.
 *
 * Called once, from the root layout, inside the navigation tree it binds. A layout effect
 * rather than a passive one so the binding is in place before the first paint, which is
 * early enough for a tap on that frame.
 */
export function useNavigationBinding(): void {
  const router = useRouter();

  useLayoutEffect(() => mountedRouter.bind(router), [router]);
}

/**
 * The router to navigate with.
 *
 * Falls back to expo-router's shared object when nothing has bound yet — during the very
 * first render, and in tests. The fallback is the previous behaviour, so nothing that
 * worked before can be made worse by it.
 */
function nav(): ImperativeRouter {
  return mountedRouter.get() ?? sharedRouter;
}

/** One member's record. From Home or Team this is the leader's own profile. */
export function openMember(memberId: string) {
  nav().push({ pathname: "/members/[id]", params: { id: memberId } });
}

/** The edit form for a member — Edit Profile when the member is the leader's own. */
export function openEditProfile(memberId: string) {
  nav().push({ pathname: "/members/edit", params: { id: memberId } });
}

/**
 * The Add Member form, optionally with a position already chosen.
 *
 * Both arguments travel together: a parent without a side, or a side without a parent,
 * would leave the form half-filled in a way the user did not ask for.
 */
export function openAddMember(parentId?: string, position?: PlacementSide) {
  nav().push({
    pathname: "/members/new",
    params: parentId && position ? { parent: parentId, position } : {},
  });
}

/**
 * The reorganize-and-delete flow for a member who has people placed below them.
 *
 * A screen of its own rather than a dialog: the leader has a choice to make and a plan
 * to read, and both have to survive a glance away from the phone. Opening it writes
 * nothing — backing out leaves the team exactly as it was.
 */
export function openDeleteMember(memberId: string) {
  nav().push({ pathname: "/members/delete", params: { id: memberId } });
}

/**
 * The exact chain of placements from the leader at the root down to this member.
 *
 * A screen rather than a section on the member's own, because a deep path scrolls and
 * because it is the one view whose whole subject is the way down to someone. Backing out
 * returns to the member they came from.
 */
export function openPlacementPath(memberId: string) {
  nav().push({ pathname: "/members/path", params: { id: memberId } });
}

export function openTeam() {
  nav().navigate("/team");
}

export function openSearch() {
  nav().navigate("/search");
}

export function openSettings() {
  nav().navigate("/settings");
}

/** The sign-in and registration screens, from onboarding. */
export function openAuth() {
  nav().push("/auth");
}

/**
 * The member just created, in place of the form that created them.
 *
 * `replace` rather than `push`: backing out of the new member's record should return to
 * the team, not to a filled-in form for someone who already exists.
 */
export function openCreatedMember(memberId: string) {
  nav().replace({ pathname: "/members/[id]", params: { id: memberId } });
}

/** Back to wherever the user came from. */
export function goBack() {
  nav().back();
}

/** Whether there is anywhere to go back to — false at the bottom of the stack. */
export function canGoBack(): boolean {
  return nav().canGoBack();
}
