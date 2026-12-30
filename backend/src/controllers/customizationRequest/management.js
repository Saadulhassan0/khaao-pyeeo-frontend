import { publish } from "../../alerts/publish.js";
import { writeGroup } from "../../services/writeGroup.js";
import { customRequest } from "../../services/requests.js";
import { activate } from "../../services/activate.js";
import CustomizationRequest from "../../models/CustomizationRequest.js";

export const getMyCustomizationRequests = async (req, res) => {
  try {
    const requests = await CustomizationRequest.find({
      customer: req.user._id,
    })
      .populate("mealSchedule.meal", "name price")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    console.error("Get customization requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve requests.",
    });
  }
};

export const getAllCustomizationRequests = async (req, res) => {
  try {
    const requests = await CustomizationRequest.find()
      .populate("customer", "name email phone")
      .populate("reviewedBy", "name email")
      .populate("mealSchedule.meal", "name price")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    console.error("Get all customization requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve requests.",
    });
  }
};

export const updateCustomizationRequest = async (req, res) => {
  try {
    const allowed = ["quoted", "changes", "accepted", "rejected", "cancelled"];

    const { status, quotedPrice } = req.body;

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request status.",
      });
    }

    if (
      quotedPrice !== undefined &&
      (!Number.isFinite(Number(quotedPrice)) || Number(quotedPrice) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid quoted price.",
      });
    }

    const request = await CustomizationRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Request not found.",
      });
    }

    if (request.status === "accepted" && status !== "accepted")
      return res.status(409).json({ message: "Manage the subscription instead." });
    if (request.status === "accepted") {
      res.locals.unchanged = true;
      return res.json({ success: true, data: request });
    }
    if (["accepted", "quoted"].includes(status) && (quotedPrice ?? request.quotedPrice) == null)
      return res.status(400).json({ message: "Enter the price first." });
    const note = String(req.body.adminResponse || "").trim();
    if (note.length > 1800 || (["changes", "rejected"].includes(status) && !note))
      return res.status(400).json({ message: "Enter a response of up to 1800 characters." });
    request.adminResponse = note;
    request.status = status;

    if (quotedPrice !== undefined) {
      request.quotedPrice = Number(quotedPrice);
    }

    await writeGroup(async () => {
      if (status === "accepted") {
        const linked = await customRequest(request);
        linked.quotedPrice = request.quotedPrice;
        await activate(linked);
        linked.status = "accepted";
        await linked.save();
      }
      request.reviewedBy = req.user._id;
      request.reviewedAt = new Date();

      await request.save();
    });
    await publish({
      customer: request.customer,
      kind: "customization",
      id: request.id,
      title: "Customization " + status,
      message:
        (request.reference || request.id) +
        " · " +
        status +
        (request.quotedPrice != null ? " · PKR " + request.quotedPrice : "") +
        "\n" +
        note,
    });
    return res.json({
      success: true,
      message: "Customization request updated.",
      data: request,
    });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ message: error.message });

    return res.status(500).json({
      success: false,
      message: "Unable to update request.",
    });
  }
};
