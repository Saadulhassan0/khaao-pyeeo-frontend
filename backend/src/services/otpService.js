import jwt from "jsonwebtoken";

export const generateResetToken = (userId, version = 0) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return jwt.sign(
    {
      id: userId,
      version,
      purpose: "password-reset",
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "15m",
    },
  );
};

export const verifyResetToken = (token) => {
  if (!token || typeof token !== "string") {
    throw new Error("A reset token is required.");
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  if (decoded.purpose !== "password-reset") {
    throw new Error("Invalid reset token.");
  }

  return decoded;
};

export const generateEmailVerificationToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return jwt.sign(
    {
      id: userId,
      purpose: "email-verification",
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "24h",
    },
  );
};

export const verifyEmailVerificationToken = (token) => {
  if (!token || typeof token !== "string") {
    throw new Error("A verification token is required.");
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  if (decoded.purpose !== "email-verification") {
    throw new Error("Invalid verification token.");
  }

  return decoded;
};
