import { CreditCard } from "lucide-react";

export default function PaymentAccountsSection({ settings, update }) {
  const groups = [
    {
      title: "JazzCash",
      fields: [
        ["jazzcashAccountTitle", "JazzCash Account Title"],
        ["jazzcashAccountNumber", "JazzCash Account Number"],
      ],
    },
    {
      title: "Easypaisa",
      fields: [
        ["easypaisaAccountTitle", "Easypaisa Account Title"],
        ["easypaisaAccountNumber", "Easypaisa Account Number"],
      ],
    },
    {
      title: "Bank Transfer",
      fields: [
        ["bankName", "Bank Name"],
        ["bankAccountTitle", "Bank Account Title"],
        ["bankAccountNumber", "Bank Account Number"],
        ["bankIban", "IBAN"],
      ],
    },
  ];

  return (
    <section className="settings-section">
      <div className="settings-section-heading">
        <span>
          <CreditCard size={19} />
        </span>
        <div>
          <h2>Payment Account Details</h2>
          <p>These account details are shown to customers on the payment information page.</p>
        </div>
      </div>

      {groups.map((group) => (
        <div key={group.title} style={{ marginBottom: 18 }}>
          <h3
            style={{
              margin: "0 0 10px",
              fontSize: 14,
              color: "#604738",
            }}
          >
            {group.title}
          </h3>

          <div className="settings-form-grid">
            {group.fields.map(([name, label]) => (
              <div className="settings-field" key={name}>
                <label>{label}</label>
                <input name={name} value={settings[name] || ""} onChange={update} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
