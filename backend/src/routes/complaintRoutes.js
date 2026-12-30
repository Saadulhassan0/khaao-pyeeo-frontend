import Complaint from "../models/Complaint.js";
import { publish } from "../alerts/publish.js";
import { customerOnly } from "../middleware/authMiddleware.js";
import express from "express";

import {
  createComplaint,
  getMyComplaints,
  getMyComplaintById,
  getAllComplaints,
  updateComplaint,
} from "../controllers/complaintController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", protect, customerOnly, createComplaint);

router.get("/my", protect, customerOnly, getMyComplaints);

router.get("/my/:id", protect, customerOnly, getMyComplaintById);

router.get("/", protect, adminOnly, getAllComplaints);

router.patch("/:id", protect, adminOnly, updateComplaint);

router.post("/:id/reply", protect, customerOnly, async (req, res) => {
  const text = String(req.body.text || "").trim();
  if (!text || text.length > 1500)
    return res.status(400).json({ message: "Enter a reply up to 1500 characters." });
  const record = await Complaint.findOneAndUpdate(
    { _id: req.params.id, customer: req.user._id },
    {
      $push: { replies: { sender: "Customer", text } },
      $set: { status: "open", resolvedAt: null },
    },
    { returnDocument: "after" },
  );
  if (!record) return res.status(404).json({ message: "Complaint not found." });
  await publish({
    customer: req.user,
    kind: "complaints",
    id: record.id,
    title: "Complaint reply",
    staff: true,
    message: record.subject + " · " + text,
    customerAlert: true,
  });
  res.json({ data: record });
});
export default router;
