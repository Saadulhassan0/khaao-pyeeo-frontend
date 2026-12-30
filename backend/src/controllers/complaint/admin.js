import { publish } from "../../alerts/publish.js";
import mongoose from "mongoose";
import Complaint from "../../models/Complaint.js";

const allowedStatuses = ["open", "in_progress", "resolved", "closed"];

export const getAllComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate("customer", "name email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: complaints.length,
      data: complaints,
    });
  } catch (error) {
    console.error("Get all complaints error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve complaints.",
    });
  }
};

export const updateComplaint = async (req, res) => {
  try {
    const { status, adminResponse } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID.",
      });
    }

    if (status !== undefined && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint status.",
      });
    }

    if (
      adminResponse !== undefined &&
      (typeof adminResponse !== "string" || adminResponse.length > 3000)
    ) {
      return res.status(400).json({
        success: false,
        message: "Admin response must be a text value of up to 3000 characters.",
      });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found.",
      });
    }

    const previousStatus = complaint.status;
    const previousResponse = complaint.adminResponse || "";

    if (status !== undefined) {
      complaint.status = status;
    }

    if (adminResponse !== undefined) {
      complaint.adminResponse = adminResponse.trim();
    }

    if (status === "resolved") {
      complaint.resolvedAt = new Date();
    } else if (status !== undefined && status !== "resolved") {
      complaint.resolvedAt = null;
    }

    if (complaint.adminResponse && complaint.adminResponse !== previousResponse)
      complaint.replies.push({ sender: "Admin", text: complaint.adminResponse });
    await complaint.save();

    const statusChanged = status !== undefined && status !== previousStatus;

    const responseChanged =
      adminResponse !== undefined && complaint.adminResponse !== previousResponse;

    if (statusChanged || responseChanged) {
      await publish({
        customer: complaint.customer,
        kind: "complaints",
        id: complaint.id,
        title: "Complaint " + complaint.status,
        message: complaint.subject + " · " + complaint.adminResponse,
      });
    }
    return res.status(200).json({
      success: true,
      message: "Complaint updated successfully.",
      data: complaint,
    });
  } catch (error) {
    console.error("Update complaint error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update complaint.",
    });
  }
};
