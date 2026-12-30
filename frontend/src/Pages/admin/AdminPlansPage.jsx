import { useInitialLoad } from "../../hooks/useInitialLoad";
import PlansWorkspace from "./PlansWorkspace";
import { useState } from "react";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/admin-plans.css";

const emptyForm = {
  name: "",
  description: "",
  features: "",
  meals: "",
  weeklyPrice: "",
  monthlyPrice: "",
};

function createPlanId(name) {
  return (
    String(name || "plan")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "plan"
  );
}

export default function AdminPlansPage() {
  const [plans, setPlans] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadPlans() {
    try {
      setLoading(true);
      const result = await apiRequest("/plans/admin");
      setPlans(result.plans || []);
      setMessage("");
    } catch (error) {
      setMessage(error.message || "Unable to load plans.");
    } finally {
      setLoading(false);
    }
  }

  useInitialLoad(loadPlans);

  function startEditing(plan) {
    setEditingId(plan.id);
    setForm({
      name: plan.name || "",
      description: plan.description || "",
      features: plan.features || "",
      meals: plan.meals || "",
      weeklyPrice: plan.weeklyPrice ?? "",
      monthlyPrice: plan.monthlyPrice ?? "",
    });
    setMessage("");
  }

  function startCreating() {
    setEditingId("new");
    setForm(emptyForm);
    setMessage("");
  }

  function cancelEditing() {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleSave(event) {
    event.preventDefault();

    const validPrice = (value) =>
      value === "" || (Number.isFinite(Number(value)) && Number(value) >= 0);

    if (!form.name.trim()) {
      setMessage("Please enter a plan name.");
      return;
    }

    if (!validPrice(form.weeklyPrice) || !validPrice(form.monthlyPrice)) {
      setMessage("Enter valid non-negative prices.");
      return;
    }

    const payload = {
      ...form,
      name: form.name.trim(),
      weeklyPrice: form.weeklyPrice === "" ? null : Number(form.weeklyPrice),
      monthlyPrice: form.monthlyPrice === "" ? null : Number(form.monthlyPrice),
    };

    try {
      setSaving(true);
      setMessage("");

      if (editingId === "new") {
        const id = createPlanId(form.name);

        await apiRequest("/plans", {
          method: "POST",
          body: JSON.stringify({
            ...payload,
            id,
            active: true,
          }),
        });

        setMessage("New plan created successfully.");
      } else {
        await apiRequest(`/plans/${encodeURIComponent(editingId)}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });

        setMessage("Plan details saved successfully.");
      }

      setEditingId(null);
      setForm(emptyForm);
      await loadPlans();
    } catch (error) {
      setMessage(error.message || "Unable to save plan.");
    } finally {
      setSaving(false);
    }
  }

  async function togglePlanStatus(plan) {
    try {
      setMessage("");

      await apiRequest(`/plans/${encodeURIComponent(plan.id)}`, {
        method: "PUT",
        body: JSON.stringify({
          active: !plan.active,
        }),
      });

      await loadPlans();
      setMessage(plan.active ? "Plan deactivated successfully." : "Plan activated successfully.");
    } catch (error) {
      setMessage(error.message || "Unable to update plan status.");
    }
  }

  async function handleDelete(plan) {
    const confirmed = window.confirm(`Are you sure you want to delete the ${plan.name} plan?`);

    if (!confirmed) return;

    try {
      setMessage("");

      await apiRequest(`/plans/${encodeURIComponent(plan.id)}`, {
        method: "DELETE",
      });

      await loadPlans();
      setMessage(`${plan.name} plan deleted successfully.`);
    } catch (error) {
      setMessage(error.message || "Unable to delete plan.");
    }
  }

  return (
    <PlansWorkspace
      plans={plans}
      editingId={editingId}
      form={form}
      message={message}
      loading={loading}
      saving={saving}
      startEditing={startEditing}
      startCreating={startCreating}
      cancelEditing={cancelEditing}
      handleChange={handleChange}
      handleSave={handleSave}
      togglePlanStatus={togglePlanStatus}
      handleDelete={handleDelete}
    />
  );
}
