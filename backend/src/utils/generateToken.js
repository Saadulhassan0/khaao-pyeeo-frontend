import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";

const generateToken = (userId, version = 0) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return jwt.sign(
    {
      id: userId,
      jti: randomUUID(),
      version,
      purpose: "app-session",
      assured: true,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    },
  );
};

export default generateToken;
