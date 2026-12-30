export function updateSetting(setSettings, event) {
  const { name, value } = event.target;

  setSettings((old) => ({
    ...old,
    [name]: value,
  }));
}

export function updateSettingsList(setSettings, field, id, key, value) {
  setSettings((old) => ({
    ...old,
    [field]: old[field].map((item) => (item.id === id ? { ...item, [key]: value } : item)),
  }));
}
