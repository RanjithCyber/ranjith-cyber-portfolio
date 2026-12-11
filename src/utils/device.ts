export const COMPACT_DEVICE_QUERY =
  "(max-width: 1023px), (pointer: coarse)";

export function getIsCompactDevice(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia(COMPACT_DEVICE_QUERY).matches
  );
}

export function subscribeToCompactDevice(callback: () => void) {
  if (typeof window === "undefined") return () => {};

  const mediaQuery = window.matchMedia(COMPACT_DEVICE_QUERY);
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}
