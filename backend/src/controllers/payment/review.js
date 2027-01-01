import { publish } from "../../alerts/publish.js";
import { writeGroup } from "../../services/writeGroup.js";
import { resolveBooking, applyDecision } from "../../services/paymentLinks.js";
import Payment from "../../models/Payment.js";

export const updatePaymentStatus = async (req, res) => {
  try {
    const status = req.body.status ?? req.body.verificationStatus;
    const adminNote = req.body.adminNote;

    if (!["Verified", "Rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Verified or Rejected.",
      });
    }

    const payment = await Payment.findById(req.params.id).select("+paymentProof");

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    if (payment.verificationStatus !== "Pending") {
      return res.status(409).json({
        success: false,
        message: "Only pending payments can be reviewed.",
      });
    }

    const target = await resolveBooking(payment.customer, {
      orderId: payment.order,
      subscriptionId: payment.subscription,
      bookingReference: payment.bookingReference,
    });
    if (
      status === "Verified" &&
      (!target || target.paid || target.amount !== payment.amount || !payment.paymentProof?.dataUrl)
    )
      return res
        .status(409)
        .json({ message: "Payment does not match an outstanding booking with proof." });
    let activated = [];
    const reviewed = await writeGroup(async () => {
      const reviewed = await Payment.findOneAndUpdate(
        { _id: payment._id, verificationStatus: "Pending" },
        {
          verificationStatus: status,
          $unset: { openBooking: 1 },
          adminNote: typeof adminNote === "string" ? adminNote.trim() : "",
          verifiedBy: req.user._id,
          verifiedAt: new Date(),
        },
        { returnDocument: "after" },
      );
      if (!reviewed) return null;
      try {
        if (target && !target.paid) activated = await applyDecision(target, status);
      } catch (error) {
        await Payment.updateOne(
          { _id: payment._id },
          {
            verificationStatus: "Pending",
            openBooking: String(payment.customer) + ":" + payment.bookingReference,
            $unset: { verifiedAt: 1, verifiedBy: 1 },
          },
        );
        throw error;
      }
      return reviewed;
    });
    if (!reviewed) return res.status(409).json({ message: "Already reviewed." });
    for (const request of activated) {
      await publish({
        customer: payment.customer, kind: "subscriptions", id: request.id,
        title: "Subscription activated",
        message: (request.planName || "Custom subscription") + " · " + request.duration + " · " + payment.bookingReference,
      });
    }
    reviewed.paymentProof = undefined;
    await publish({
      customer: payment.customer,
      kind: "payments",
      title: "Payment " + status,
      id: payment.id,
      message: payment.bookingReference + " · " + status + " " + (adminNote || ""),
    });
    return res.json({
      success: true,
      message: `Payment ${status.toLowerCase()} successfully.`,
      payment: reviewed,
    });
  } catch (error) {
    if (error.status === 409) return res.status(409).json({message:error.message});
    console.error("Update payment status error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update payment status.",
    });
  }
};
