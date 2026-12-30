import { publish } from "../../alerts/publish.js";
import { resolveBooking } from "../../services/paymentLinks.js";
import Payment from "../../models/Payment.js";

const ALLOWED_PROOF_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

function validatePaymentProof(proof) {
  if (!proof?.dataUrl) return "Payment proof is required.";

  if (!proof.name || !ALLOWED_PROOF_TYPES.includes(proof.type)) {
    return "Proof must be JPG, PNG, WEBP or PDF.";
  }

  const prefix = `data:${proof.type};base64,`;

  if (
    typeof proof.dataUrl !== "string" ||
    !proof.dataUrl.startsWith(prefix) ||
    !/^([A-Za-z0-9+/]+)={0,2}$/.test(proof.dataUrl.slice(prefix.length)) ||
    Buffer.byteLength(proof.dataUrl.slice(prefix.length), "base64") > 1000000
  ) {
    return "Invalid proof file or file exceeds the size limit.";
  }

  return null;
}

export const submitPayment = async (req, res) => {
  try {
    const {
      bookingReference,
      subscriptionId,
      orderId,
      amount,
      paymentMethod,
      transactionReference,
      paymentProof,
    } = req.body;

    const target = await resolveBooking(req.user._id, {
      orderId,
      subscriptionId,
      bookingReference,
    });
    if (
      !target ||
      target.paid ||
      target.amount !== Number(amount) ||
      amount == null ||
      amount === ""
    )
      return res
        .status(400)
        .json({ message: "Check the booking reference, outstanding balance and payment amount." });
    const {
      reference: finalReference,
      order: linkedOrder,
      subscription: linkedSubscription,
    } = target;
    if (
      await Payment.exists({
        customer: req.user._id,
        bookingReference: finalReference,
        verificationStatus: "Pending",
      })
    )
      return res
        .status(409)
        .json({ message: "A payment for this booking is already under review." });
    if (!transactionReference?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Transaction reference is required.",
      });
    }

    if (
      amount !== undefined &&
      amount !== null &&
      amount !== "" &&
      (!Number.isFinite(Number(amount)) || Number(amount) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid payment amount.",
      });
    }

    const proofError = validatePaymentProof(paymentProof);

    if (proofError) {
      return res.status(400).json({
        success: false,
        message: proofError,
      });
    }

    const payment = await Payment.create({
      customer: req.user._id,
      openBooking: String(req.user._id) + ":" + finalReference,
      bookingReference: finalReference,
      order: linkedOrder,
      subscription: linkedSubscription,
      amount: amount === "" || amount == null ? null : Number(amount),
      paymentMethod: paymentMethod || "Bank Transfer",
      transactionReference: transactionReference.trim(),
      paymentProof: paymentProof?.dataUrl
        ? {
            name: paymentProof.name,
            type: paymentProof.type,
            dataUrl: paymentProof.dataUrl,
          }
        : undefined,
      verificationStatus: "Pending",
    });

    await publish({
      customer: req.user,
      kind: "payments",
      id: payment.id,
      title: "Payment submitted",
      message: payment.bookingReference + " · PKR " + payment.amount + " · Awaiting verification",
      staff: true,
      details: payment,
    });
    return res.status(201).json({
      success: true,
      message: "Payment submitted. Admin verification is pending.",
      payment,
    });
  } catch (error) {
    if (error.code === 11000)
      return res.status(409).json({ message: "This payment is already being reviewed." });
    if (error.name === "ValidationError")
      return res.status(400).json({ message: "Invalid payment information." });
    console.error("Submit payment error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to submit payment.",
    });
  }
};
