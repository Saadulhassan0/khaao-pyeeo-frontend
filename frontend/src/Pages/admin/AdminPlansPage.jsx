import { useInitialLoad } from "../../hooks/useInitialLoad";
import { days } from "../public/planFormat";
import PlansWorkspace from "./PlansWorkspace";
import { useState } from "react";
import { apiRequest } from "../../services/apiClient";
import "../../styles/layouts/admin-plans.css";

const emptyForm = {
  name: "",
  description: "",
  features: "",
  active: true, cover: "", schedule: [], meals: "",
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
  const [foods, setFoods] = useState([]);
  const [plans, setPlans] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadPlans() {
    try {
      setLoading(true);
      const [result, food] = await Promise.all([apiRequest("/plans/admin"), apiRequest("/food/admin")]);
      setFoods(food.items || []);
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
    // Suggest only exact matches. The admin reviews weekday order before saving.
    const names = (plan.meals || "").split(/\r?\n/).map(line=>line.replace(/,\s*$/,"").trim().toLowerCase()).filter(Boolean);
    const suggested = names.length === 5 ? days.map((day,index)=>{
      const matches = foods.filter(food=>food.isAvailable && food.name.trim().toLowerCase() === names[index]);
      return {week:1,day,meal:matches.length===1 ? matches[0]._id : ""};
    }) : [];
    setForm({
      name: plan.name || "",
      description: plan.description || "",
      features: plan.features || "",
      meals: plan.meals || "",
      schedule: plan.schedule?.length ? plan.schedule : suggested, active: plan.active, cover: plan.cover || "",
      weeklyPrice: plan.weeklyPrice ?? "",
      monthlyPrice: plan.monthlyPrice ?? "",
    });
    setMessage("");
  }

  function startCreating() {
    setEditingId("__new__");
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
      meals: form.schedule.length ? "" : form.meals,
      name: form.name.trim(),
      weeklyPrice: form.weeklyPrice === "" ? null : Number(form.weeklyPrice),
      monthlyPrice: form.monthlyPrice === "" ? null : Number(form.monthlyPrice),
    };

    try {
      setSaving(true);
      setMessage("");

      if (editingId === "__new__") {
        const id = createPlanId(form.name);

        await apiRequest("/plans", {
          method: "POST",
          body: JSON.stringify({
            ...payload,
            id,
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
      foods={foods}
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
