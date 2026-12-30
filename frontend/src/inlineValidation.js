// Standard controls in dashboard and checkout forms still use HTML constraints.
// Replace the browser popover with an accessible message at the affected field.
const issues = new WeakMap();
let sequence = 0;
function render(field) {
  let issue = issues.get(field);
  if (field.validity.valid) {
    if (issue) {
      issue.node.remove();
      field.classList.remove("kp-field-invalid");
      if (issue.description) field.setAttribute("aria-describedby", issue.description);
      else field.removeAttribute("aria-describedby");
      field.removeAttribute("aria-invalid");
      issues.delete(field);
    }
    return;
  }
  if (!issue) {
    const node = document.createElement("small");
    node.id = "kp-issue-" + ++sequence;
    node.className = "kp-inline-error";
    node.setAttribute("role", "alert");
    field.after(node);
    const description = field.getAttribute("aria-describedby");
    field.setAttribute("aria-describedby", [description, node.id].filter(Boolean).join(" "));
    field.setAttribute("aria-invalid", "true");
    field.classList.add("kp-field-invalid");
    issue = { node, description };
    issues.set(field, issue);
  }
  issue.node.textContent = field.validity.valueMissing
    ? "Please complete this field."
    : field.validationMessage;
}
document.addEventListener(
  "invalid",
  (event) => {
    const field = event.target;
    if (!field.form || field.form.noValidate || !field.validity) return;
    event.preventDefault();
    render(field);
    if (field === field.form.querySelector(":invalid")) field.focus();
  },
  true,
);
for (const event of ["input", "change"])
  document.addEventListener(
    event,
    ({ target }) => {
      if (issues.has(target)) render(target);
    },
    true,
  );
