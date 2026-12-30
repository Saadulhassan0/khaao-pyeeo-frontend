export function phoneNumber(value) {
  return typeof value === "string" && /^03\d{9}$/.test(value) && !/^03\d{2}(\d)\1{6}$/.test(value)
    ? value
    : "";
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
    new TextEncoder().encode(value).length <= 72 &&
    /[a-z]/.test(value) &&
    /[A-Z]/.test(value) &&
    /\d/.test(value) &&
    /[^a-zA-Z0-9\s]/.test(value)
  );
}
export const passwordRule =
  "Use at least 8 characters with uppercase, lowercase, a number and a symbol (maximum 72 bytes).";

export const digits = (s, n = 11) => s.replace(/\D/g, "").slice(0, n);
export const mobileError = "Enter an 11-digit Pakistani mobile starting with 03.";
export function openCheck(navigate, result, from) {
  const data = { ...result, deadline: Date.now() + result.remaining };
  sessionStorage.setItem("kp-check", JSON.stringify(data));
  navigate("/verify-account", { replace: true, state: { from } });
}
