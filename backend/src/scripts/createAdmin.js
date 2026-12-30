import "dotenv/config";
import {
  validEmail,
  phoneNumber,
  phoneLookup,
  validPassword,
  passwordRule,
} from "../services/phone.js";
import { staffAlert } from "../alerts/publish.js";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import readline from "readline/promises";
import { stdin as input, stdout as output } from "process";

import connectDB from "../config/database.js";
import User from "../models/User.js";

const rl = readline.createInterface({ input, output });

async function createAdmin() {
  try {
    await connectDB();

    const email = (await rl.question("Enter Admin email: ")).trim().toLowerCase();

    const name = (await rl.question("Enter Admin name: ")).trim();

    const phone = (await rl.question("Enter Admin phone number: ")).trim();

    const password = await rl.question("Enter Admin password: ");

    if (!validEmail(email) || !name || !phoneNumber(phone) || !validPassword(password)) {
      throw new Error("Provide name, email and 11-digit 03 mobile. " + passwordRule);
    }

    const existingUser = await User.findOne({
      $or: [{ email }, phoneLookup(phone)],
    });

    if (existingUser) {
      throw new Error("An account already uses this email or phone. No account was changed.");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role: "admin",
      accountType: "individual",
      isActive: true,
    });

    await staffAlert(
      "Administrator added",
      admin.name + " · " + admin.email + " · Created via the administrator setup tool",
      "/admin",
      "security",
    ).catch(() => console.error("Admin created but notification could not be saved."));
    console.log("\nAdmin account created successfully.");
    console.log({
      name: admin.name,
      email: admin.email,
      role: admin.role,
    });
  } catch (error) {
    console.error("\nAdmin setup failed:", error.message);
    process.exitCode = 1;
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
}

createAdmin();
