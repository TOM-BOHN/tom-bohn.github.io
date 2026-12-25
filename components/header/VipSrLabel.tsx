/**
 * Says "VIP, sign-in required" to screen readers on a VIP nav link. The padlock is decorative
 * and the `title` (VIP_TITLE) is announced unreliably, so this is the text.
 */
export function VipSrLabel() {
  return <span className="sr-only"> (VIP, sign-in required)</span>
}
