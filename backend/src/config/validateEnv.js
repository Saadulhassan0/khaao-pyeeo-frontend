function isMissing(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

function isValidEncryptionKey(value) {
  const raw = String(value || "");

  let key;
  if (/^[0-9a-f]{64}$/i.test(raw)) {
    key = Buffer.from(raw, "hex");
  } else {
    key = Buffer.from(raw, "base64");
  }

  return key.length === 32;
}

export function validateEnv() {
  const missingRequired = [];

  if (isMissing(process.env.MONGODB_URI)) {
    missingRequired.push("MONGODB_URI");
  }

  if (isMissing(process.env.JWT_SECRET)) {
    missingRequired.push("JWT_SECRET");
  }

  if (missingRequired.length > 0) {
    console.error(
      "\n[env] Missing required environment variable(s): " + missingRequired.join(", "),
    );
    console.error(
      "[env] Set these in your .env file (or the process environment) before starting the server.",
    );
    console.error("[env] Example: MONGODB_URI=mongodb://127.0.0.1:27017/khaaoPyeeo\n");
    process.exit(1);
  }

  if (String(process.env.JWT_SECRET).length < 32) {
    console.warn(
      "[env] JWT_SECRET is shorter than 32 characters. Use a longer random secret in production.",
    );
  }

  if (isMissing(process.env.FRONTEND_URL)) {
    console.warn(
      "[env] FRONTEND_URL is not set. CORS falls back to http://localhost:5173 and password reset links will not point at the real frontend.",
    );
  }

  if (isMissing(process.env.GOOGLE_CLIENT_ID)) {
    console.warn("[env] GOOGLE_CLIENT_ID is not set. Google sign-in is disabled.");
  }

  if (isMissing(process.env.EMAIL_ENCRYPTION_KEY)) {
    console.warn(
      "[env] EMAIL_ENCRYPTION_KEY is not set. Admin email settings (SMTP) cannot be saved.",
    );
  } else if (!isValidEncryptionKey(process.env.EMAIL_ENCRYPTION_KEY)) {
    console.warn(
      "[env] EMAIL_ENCRYPTION_KEY is invalid (must decode to exactly 32 bytes). Admin email settings (SMTP) cannot be saved.",
    );
  }
}
