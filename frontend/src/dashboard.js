export function dashboard(user) {
  return user?.role === "admin"
    ? "/admin"
    : user?.accountType === "corporate"
      ? "/corporate"
      : "/customer";
}
