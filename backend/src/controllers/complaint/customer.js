import { publish } from "../../alerts/publish.js";
import mongoose from "mongoose";
import Complaint from "../../models/Complaint.js";

const allowedCategories = [
  "general",
  "food_quality",
  "delivery",
  "missing_item",
  "payment",
  "subscription",
  "other",
];

export const createComplaint = async (req, res) => {
  try {
    const { subject, category, description, referenceId } = req.body;

    if (!subject?.trim() || !category || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Subject, category and description are required.",
      });
    }

    if (!allowedCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint category.",
      });
    }

    const type = req.user.accountType;
    const companyName = req.user.corporateProfile?.companyName;

    if (!["individual", "corporate"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer type.",
      });
    }

    if (type === "corporate" && !companyName?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Company name is required for corporate complaints.",
      });
    }

    const complaint = await Complaint.create({
      customer: req.user._id,
      customerType: type,
      companyName: type === "corporate" ? companyName.trim() : "",
      subject: subject.trim(),
      category,
      description: description.trim(),
      referenceId: referenceId?.trim() || "",
    });

    await publish({
      customer: req.user,
      kind: "complaints",
      id: complaint.id,
      title: "Complaint submitted",
      message: complaint.subject,
      staff: true,
      details: complaint,
    });
    return res.status(201).json({
      success: true,
      message: "Complaint submitted successfully.",
      data: complaint,
    });
  } catch (error) {
    console.error("Create complaint error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to submit complaint.",
    });
  }
};

export const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({
      customer: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: complaints.length,
      data: complaints,
    });
  } catch (error) {
    console.error("Get customer complaints error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve complaints.",
    });
  }
};

export const getMyComplaintById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID.",
      });
    }

    const complaint = await Complaint.findOne({
      _id: req.params.id,
      customer: req.user._id,
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: complaint,
    });
  } catch (error) {
    console.error("Get complaint error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve complaint.",
    });
  }
};
