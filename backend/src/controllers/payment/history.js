import Payment from "../../models/Payment.js";

export const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({
      customer: req.user._id,
    })
      .select("-paymentProof.dataUrl")
      .populate("order", "reference totalAmount")
      .populate("subscription", "bookingReference planName")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    console.error("Get customer payments error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve payments.",
    });
  }
};

export const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .select("-paymentProof.dataUrl")
      .populate("customer", "name email phone")
      .populate("verifiedBy", "name email")
      .populate("order", "reference totalAmount")
      .populate("subscription", "bookingReference planName")
      .sort({ createdAt: -1 });

    return res.json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    console.error("Get all payments error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve payments.",
    });
  }
};

export const getPaymentProof = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id).select("paymentProof");

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    if (!payment.paymentProof?.dataUrl) {
      return res.status(404).json({
        success: false,
        message: "No payment proof uploaded for this payment.",
      });
    }

    return res.json({
      success: true,
      paymentProof: payment.paymentProof,
    });
  } catch (error) {
    console.error("Get payment proof error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve payment proof.",
    });
  }
};
