import crypto from "node:crypto";

const getEncryptionKey = () => {
  const value = process.env.EMAIL_ENCRYPTION_KEY || "";

  const key = /^[0-9a-f]{64}$/i.test(value)
    ? Buffer.from(value, "hex")
    : Buffer.from(value, "base64");

  if (key.length !== 32) {
    throw new Error("EMAIL_ENCRYPTION_KEY must decode to exactly 32 bytes.");
  }

  return key;
};

export const encryptSecret = (plainText) => {
  if (!plainText) return "";

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getEncryptionKey(), iv);

  const encrypted = Buffer.concat([cipher.update(String(plainText), "utf8"), cipher.final()]);

  const authTag = cipher.getAuthTag();

  return ["v1", iv.toString("hex"), authTag.toString("hex"), encrypted.toString("hex")].join(":");
};

export const decryptSecret = (storedValue) => {
  if (!storedValue) return "";

  const [version, ivHex, tagHex, encryptedHex] = storedValue.split(":");

  if (version !== "v1" || !ivHex || !tagHex || !encryptedHex) {
    throw new Error("Stored SMTP credential has an invalid format.");
  }

  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    Buffer.from(ivHex, "hex"),
  );

  decipher.setAuthTag(Buffer.from(tagHex, "hex"));

  return Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, "hex")),
    decipher.final(),
  ]).toString("utf8");
};
