import { phoneNumber } from "../../services/phone.js";
export const getCorporateProfile = async (req, res) => {
  try {
    if (req.user.accountType !== "corporate") {
      return res.status(404).json({
        success: false,
        message: "Corporate profile not found.",
      });
    }

    return res.json({
      success: true,
      data: req.user.corporateProfile,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve corporate profile.",
    });
  }
};

export const saveCorporateProfile = async (req, res) => {
  try {
    const { companyName, representativeName, contactNumber, companyAddress, headcount } = req.body;

    const count = Number(headcount);

    if (
      !companyName?.trim() ||
      !representativeName?.trim() ||
      !phoneNumber(contactNumber) ||
      contactNumber !== req.user.phone ||
      !companyAddress?.trim() ||
      !Number.isInteger(count) ||
      count < 3
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide all company details. Corporate headcount must be at least 3.",
      });
    }

    const normalizedCompanyName = companyName.trim().toLowerCase();

    req.user.accountType = "corporate";
    req.user.phone = phoneNumber(contactNumber);
    req.user.name = representativeName.trim();
    req.user.companyNameKey = normalizedCompanyName;
    req.user.corporateProfile = {
      companyName: companyName.trim(),
      representativeName: representativeName.trim(),
      contactNumber: req.user.phone,
      companyAddress: companyAddress.trim(),
      headcount: count,
    };

    await req.user.save();

    return res.json({
      success: true,
      message: "Corporate profile saved successfully.",
      data: req.user.corporateProfile,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "That phone or company name is already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to save corporate profile.",
    });
  }
};
