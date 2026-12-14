
import { useState } from "react";
import { Plus, Pencil, Trash2, X, Settings2 } from "lucide-react";
import "../../styles/layouts/admin-customization.css";

export default function AdminCustomizationPage() {
  const [options, setOptions] = useState([]);
  const [requests] = useState([]);
  const [optionName, setOptionName] = useState("");
  const [description, setDescription] = useState("");
  const [charge, setCharge] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [error, setError] = useState("");
  const [pricingLabel, setPricingLabel] = useState("");
  const [pricingValue, setPricingValue] = useState("");
  const [pricingSettings, setPricingSettings] = useState([]);

  const resetOptionForm = () => {
    setOptionName("");
    setDescription("");
    setCharge("");
    setEditingId(null);
    setError("");
  };

  const saveOption = (event) => {
    event.preventDefault();

    if (!optionName.trim()) {
      setError("Please enter a meal option name.");
      return;
    }

    if (charge !== "" && (!Number.isFinite(Number(charge)) || Number(charge) < 0)) {
      setError("Please enter a valid additional charge.");
      return;
    }

    const duplicate = options.some(
      (option) =>
        option.name.toLowerCase() === optionName.trim().toLowerCase() &&
        option.id !== editingId
    );

    if (duplicate) {
      setError("This meal option already exists.");
      return;
    }

    const data = {
      name: optionName.trim(),
      description: description.trim(),
      charge: charge === "" ? "" : Number(charge),
    };

    if (editingId) {
      setOptions((previous) =>
        previous.map((option) =>
          option.id === editingId ? { ...option, ...data } : option
        )
      );
    } else {
      setOptions((previous) => [
        ...previous,
        { id: Date.now(), ...data, active: true },
      ]);
    }

    resetOptionForm();
  };

  const editOption = (option) => {
    setEditingId(option.id);
    setOptionName(option.name);
    setDescription(option.description);
    setCharge(option.charge);
    setError("");
  };

  const toggleOption = (id) => {
    setOptions((previous) =>
      previous.map((option) =>
        option.id === id ? { ...option, active: !option.active } : option
      )
    );
  };

  const savePricingSetting = (event) => {
    event.preventDefault();

    if (!pricingLabel.trim() || pricingValue === "") return;
    if (!Number.isFinite(Number(pricingValue)) || Number(pricingValue) < 0) return;

    setPricingSettings((previous) => [
      ...previous,
      { id: Date.now(), label: pricingLabel.trim(), value: Number(pricingValue) },
    ]);

    setPricingLabel("");
    setPricingValue("");
  };

  return (
    <main className="admin-customization-page">
      <header className="admin-customization-header">
        <span>ADMINISTRATION</span>
        <h1>Customization Management</h1>
        <p>Manage custom meal options, additional charges and pricing settings.</p>
      </header>

      <div className="customization-notice">
        <strong>Separate Customization Section</strong>
        <p>
          Changes made here do not automatically change Basic, Standard or
          Premium predefined plan contents.
        </p>
      </div>

      <section className="customization-card">
        <div className="customization-heading">
          <div className="customization-heading-icon">
            <Settings2 size={20} />
          </div>
          <div>
            <h2>{editingId ? "Edit Meal Option" : "Add Custom Meal Option"}</h2>
            <p>Manage the options customers can select when customizing meals.</p>
          </div>
        </div>

        <form onSubmit={saveOption} className="customization-form">
          <label>
            Meal Option Name <span>*</span>
            <input
              value={optionName}
              onChange={(event) => setOptionName(event.target.value)}
              placeholder="Enter meal option name"
            />
          </label>

          <label>
            Description
            <textarea
              rows="2"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Enter option description"
            />
          </label>

          <label>
            Additional Charge (optional)
            <input
              type="number"
              min="0"
              step="0.01"
              value={charge}
              onChange={(event) => setCharge(event.target.value)}
              placeholder="Enter additional charge"
            />
          </label>

          {error && <p className="customization-error">{error}</p>}

          <div className="customization-form-actions">
            <button type="submit" className="customization-primary-button">
              <Plus size={16} />
              {editingId ? "Save Changes" : "Add Meal Option"}
            </button>
            {editingId && (
              <button
                type="button"
                className="customization-cancel-button"
                onClick={resetOptionForm}
              >
                <X size={16} /> Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="customization-card">
        <div className="customization-list-heading">
          <div>
            <h2>Available Custom Meal Options</h2>
            <p>Activate or deactivate options and update their details.</p>
          </div>
          <span>{options.length} Options</span>
        </div>

        {options.length === 0 ? (
          <div className="customization-empty">
            <Settings2 size={28} />
            <h3>No Custom Meal Options Yet</h3>
            <p>Options added through the form will appear here.</p>
          </div>
        ) : (
          <div className="customization-table-wrapper">
            <table className="customization-table">
              <thead>
                <tr>
                  <th>Meal Option</th>
                  <th>Description</th>
                  <th>Additional Charge</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {options.map((option) => (
                  <tr key={option.id}>
                    <td><strong>{option.name}</strong></td>
                    <td>{option.description || "—"}</td>
                    <td>{option.charge === "" ? "Not set" : option.charge}</td>
                    <td>
                      <span className={`customization-status ${option.active ? "active" : "inactive"}`}>
                        {option.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="customization-row-actions">
                        <button type="button" onClick={() => editOption(option)}>
                          <Pencil size={15} /> Edit
                        </button>
                        <button type="button" onClick={() => toggleOption(option.id)}>
                          {option.active ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          type="button"
                          className="customization-delete"
                          onClick={() => setDeleteId(option.id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                      {deleteId === option.id && (
                        <div className="customization-delete-confirm">
                          <span>Delete this option?</span>
                          <button
                            type="button"
                            onClick={() => {
                              setOptions((previous) =>
                                previous.filter((item) => item.id !== option.id)
                              );
                              if (editingId === option.id) resetOptionForm();
                              setDeleteId(null);
                            }}
                          >
                            Yes
                          </button>
                          <button type="button" onClick={() => setDeleteId(null)}>
                            No
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="customization-card">
        <div className="customization-list-heading">
          <div>
            <h2>Customization Pricing Configuration</h2>
            <p>Add pricing settings using labels defined by your business.</p>
          </div>
        </div>

        <form className="customization-pricing-form" onSubmit={savePricingSetting}>
          <label>
            Setting Name
            <input
              value={pricingLabel}
              onChange={(event) => setPricingLabel(event.target.value)}
              placeholder="Enter setting name"
            />
          </label>
          <label>
            Amount
            <input
              type="number"
              min="0"
              step="0.01"
              value={pricingValue}
              onChange={(event) => setPricingValue(event.target.value)}
              placeholder="Enter amount"
            />
          </label>
          <button type="submit" className="customization-primary-button">
            <Plus size={16} /> Add Setting
          </button>
        </form>

        {pricingSettings.length > 0 && (
          <div className="customization-settings-list">
            {pricingSettings.map((setting) => (
              <div key={setting.id}>
                <span>{setting.label}</span>
                <strong>{setting.value}</strong>
                <button
                  type="button"
                  onClick={() =>
                    setPricingSettings((previous) =>
                      previous.filter((item) => item.id !== setting.id)
                    )
                  }
                  aria-label={`Delete ${setting.label}`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="customization-card">
        <div className="customization-list-heading">
          <div>
            <h2>Custom Subscription Requests</h2>
            <p>View requests submitted by customers.</p>
          </div>
          <span>{requests.length} Requests</span>
        </div>

        {requests.length === 0 ? (
          <div className="customization-empty">
            <h3>No Custom Subscription Requests</h3>
            <p>Submitted requests will appear here when connected to the booking flow.</p>
          </div>
        ) : null}
      </section>

      <p className="customization-footer">
        All changes are temporary and will reset when the page is refreshed.
      </p>
    </main>
  );
}
