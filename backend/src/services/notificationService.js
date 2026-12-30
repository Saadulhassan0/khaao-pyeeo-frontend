import { sendStatusEmail } from "./emailService.js";
export const notifyCustomer = async (user, subject, message) => {
  try {
    return await sendStatusEmail({
      user,
      subject,
      message,
    });
  } catch (error) {
    console.error("Customer notification error:", error.message);
    return false;
  }
};
