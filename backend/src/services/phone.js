export function phoneNumber(value) {
  return typeof value === "string" && /^03\d{9}$/.test(value) && !/^03\d{2}(\d)\1{6}$/.test(value)
    ? value
    : "";
}
export function localPhone(value) {
  return phoneNumber(
    String(value || "")
      .replace(/[ ()-]/g, "")
      .replace(/^\+?92(?=3\d{9}$)/, "0"),
  );
}
// Older records may contain country codes and formatting.
export function phoneLookup(local) {
  if (!phoneNumber(local)) return { phone: { $in: [] } };
  const gap = "[ ()-]*";
  return {
    phone: new RegExp(
      "^" + gap + "(?:0|\\+?9" + gap + "2)" + gap + local.slice(1).split("").join(gap) + gap + "$",
    ),
  };
}
export function validEmail(value) {
  return (
    typeof value === "string" &&
    value.length <= 254 &&
    !value.startsWith(".") &&
    !value.includes("..") &&
    !value.includes(".@") &&
    /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(value) &&
    !/[<>,;:\\"]/.test(value)
  );
}
export function validPassword(value) {
  return (
    typeof value === "string" &&
    value.length >= 8 &&
    Buffer.byteLength(value) <= 72 &&
    /[a-z]/.test(value) &&
    /[A-Z]/.test(value) &&
    /\d/.test(value) &&
    /[^a-zA-Z0-9\s]/.test(value)
  );
}
export const passwordRule =
  "Use at least 8 characters with uppercase, lowercase, a number and a symbol (maximum 72 bytes).";
