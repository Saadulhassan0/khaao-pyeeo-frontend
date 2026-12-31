import { timing } from "../../utils/generateToken.js";
import { publicUser } from "../auth/accountHelpers.js";

export const getMe = async (req, res) => {
  return res.json({
    success: true,
    session: timing(req.loginSession),
    user: publicUser(req.user),
  });
};

export const updateMe = async (req, res) => {
  try {
    const { name, phone, profileImage } = req.body;

    if (name !== undefined) {
      const trimmedName = String(name).trim();
      if (!trimmedName) {
        return res.status(400).json({
          success: false,
          message: "Name cannot be empty.",
        });
      }
      req.user.name = trimmedName;
      if (req.user.corporateProfile) req.user.corporateProfile.representativeName = trimmedName;
    }

    if (phone !== undefined && phone !== req.user.phone)
      return res.status(400).json({ message: "Use Verify new number to change your mobile." });

    if (profileImage !== undefined) {
      if (profileImage !== "") {
        if (
          typeof profileImage !== "string" ||
          !profileImage.startsWith("data:image/") ||
          Buffer.byteLength(profileImage.split(",")[1] || "", "base64") > 1000000
        ) {
          return res.status(400).json({
            success: false,
            message: "Profile picture must be an image data URL smaller than 1 MB.",
          });
        }
      }
      req.user.profileImage = profileImage;
    }

    await req.user.save();

    return res.json({
      success: true,
      message: "Profile updated.",
      session: timing(req.loginSession),
    user: publicUser(req.user),
    });
  } catch (error) {
    const duplicate = error.code === 11000;
    return res.status(duplicate ? 409 : 500).json({
      success: false,
      message: duplicate ? "That phone number is already in use." : "Unable to update profile.",
    });
  }
};
