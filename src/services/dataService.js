
// Shared frontend data service for KHAAO PYEEO.
// All pages should use this service instead of creating separate
// localStorage logic for the same business records.

import { MOCK_DATABASE } from "../data/mockDatabase";

// Prefix used to keep all application data keys consistent.
const STORAGE_PREFIX = "khaaoPyeeo_";

// Event name used to notify pages when shared data changes.
export const DATA_UPDATED_EVENT = "khaaoPyeeoDataUpdated";

// Convert a collection name into its browser storage key.
function getStorageKey(collection) {
  return `${STORAGE_PREFIX}${collection}`;
}

// Check whether a collection exists in the central database.
function isValidCollection(collection) {
  return Object.prototype.hasOwnProperty.call(
    MOCK_DATABASE,
    collection
  );
}

// Read a collection from browser storage.
// Return its initial structure when no saved data exists.
export function getRecords(collection) {
  if (!isValidCollection(collection)) {
    console.error(`Unknown data collection: ${collection}`);
    return [];
  }

  try {
    const savedData = localStorage.getItem(
      getStorageKey(collection)
    );

    if (savedData === null) {
      return MOCK_DATABASE[collection];
    }

    const parsedData = JSON.parse(savedData);

    // Settings are stored as an object; other collections are arrays.
    if (collection === "websiteSettings") {
      return parsedData && typeof parsedData === "object"
        ? parsedData
        : {};
    }

    return Array.isArray(parsedData) ? parsedData : [];
  } catch (error) {
    console.error(`Unable to read ${collection}:`, error);

    return MOCK_DATABASE[collection];
  }
}

// Save a complete collection and notify other application pages.
export function saveRecords(collection, records) {
  if (!isValidCollection(collection)) {
    console.error(`Unknown data collection: ${collection}`);
    return false;
  }

  // Validate the expected data structure before saving.
  const isSettings = collection === "websiteSettings";
  const validData = isSettings
    ? records !== null && typeof records === "object" && !Array.isArray(records)
    : Array.isArray(records);

  if (!validData) {
    console.error(`Invalid data supplied for ${collection}`);
    return false;
  }

  try {
    localStorage.setItem(
      getStorageKey(collection),
      JSON.stringify(records)
    );

    // Notify pages in the same browser tab.
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent(DATA_UPDATED_EVENT, {
          detail: { collection },
        })
      );
    }

    return true;
  } catch (error) {
    console.error(`Unable to save ${collection}:`, error);
    return false;
  }
}

// Generate a unique ID for a new record.
function generateRecordId() {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  // Fallback for environments without crypto.randomUUID.
  return `KP-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

// Find one record using its ID.
export function getRecordById(collection, recordId) {
  const records = getRecords(collection);

  if (!Array.isArray(records)) {
    return null;
  }

  return records.find((record) => record.id === recordId) || null;
}

// Add a new record to a collection.
export function addRecord(collection, record) {
  const records = getRecords(collection);

  if (!Array.isArray(records)) {
    return null;
  }

  const newRecord = {
    ...record,
    id: record.id || generateRecordId(),
    createdAt: record.createdAt || new Date().toISOString(),
  };

  const saved = saveRecords(collection, [...records, newRecord]);

  return saved ? newRecord : null;
}

// Update an existing record without changing its original ID.
export function updateRecord(collection, recordId, updates) {
  const records = getRecords(collection);

  if (!Array.isArray(records)) {
    return false;
  }

  const recordExists = records.some(
    (record) => record.id === recordId
  );

  if (!recordExists) {
    return false;
  }

  const updatedRecords = records.map((record) =>
    record.id === recordId
      ? { ...record, ...updates, id: record.id }
      : record
  );

  return saveRecords(collection, updatedRecords);
}

// Delete one record using its ID.
export function deleteRecord(collection, recordId) {
  const records = getRecords(collection);

  if (!Array.isArray(records)) {
    return false;
  }

  const updatedRecords = records.filter(
    (record) => record.id !== recordId
  );

  // Do not report success if the record did not exist.
  if (updatedRecords.length === records.length) {
    return false;
  }

  return saveRecords(collection, updatedRecords);
}

// Clear one collection when resetting frontend test data.
export function clearRecords(collection) {
  if (!isValidCollection(collection)) {
    return false;
  }

  const emptyData =
    collection === "websiteSettings" ? {} : [];

  return saveRecords(collection, emptyData);
}
