export default function EmailSettingsSectionFormGrid({
  settings,
  password,
  setPassword,
  updateField,
}) {
  return (
    <div className="settings-form-grid">
      <div className="settings-field">
        <label>Sender Name</label>
        <input name="senderName" value={settings.senderName} onChange={updateField} required />
      </div>

      <div className="settings-field">
        <label>Sender Email</label>
        <input
          name="senderEmail"
          type="email"
          value={settings.senderEmail}
          onChange={updateField}
          required
        />
      </div>

      <div className="settings-field">
        <label>SMTP Host</label>
        <input name="host" value={settings.host} onChange={updateField} required />
      </div>

      <div className="settings-field">
        <label>SMTP Port</label>
        <input
          name="port"
          type="number"
          min="1"
          max="65535"
          value={settings.port}
          onChange={updateField}
          required
        />
      </div>

      <div className="settings-field">
        <label>SMTP Username</label>
        <input name="username" value={settings.username} onChange={updateField} required />
      </div>

      <div className="settings-field">
        <label>New SMTP Password</label>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder={
            settings.hasPassword
              ? "Saved password is hidden; enter only to replace it"
              : "Enter Gmail app password when ready"
          }
          autoComplete="new-password"
        />
        <small>
          {settings.hasPassword
            ? "A password is already saved securely."
            : "No SMTP password has been saved yet."}
        </small>
      </div>
    </div>
  );
}
