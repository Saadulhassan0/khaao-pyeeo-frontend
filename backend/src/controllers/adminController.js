import DiscountTier from "../models/DiscountTier.js";
import User from "../models/User.js";

export const getDiscountTiers = async (req, res) => {
  try {
    const tiers = await DiscountTier.find().sort({ minHeadcount: 1 });

    return res.json({ success: true, data: tiers });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve discount tiers.",
    });
  }
};

export const createDiscountTier = async (req, res) => {
  try {
    const { name, minHeadcount, maxHeadcount, discount, active } = req.body;
    const min = Number(minHeadcount);
    const max = maxHeadcount === "" || maxHeadcount == null ? null : Number(maxHeadcount);
    const percentage = Number(discount);

    if (
      !name?.trim() ||
      !Number.isInteger(min) ||
      min < 3 ||
      (max !== null && (!Number.isInteger(max) || max < min)) ||
      !Number.isFinite(percentage) ||
      percentage < 0 ||
      percentage > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid tier name, headcount range and discount.",
      });
    }

    const tier = await DiscountTier.create({
      name: name.trim(),
      minHeadcount: min,
      maxHeadcount: max,
      discount: percentage,
      active: active !== false,
    });

    return res.status(201).json({
      success: true,
      message: "Discount tier created.",
      data: tier,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to create discount tier.",
    });
  }
};

export const updateDiscountTier = async (req, res) => {
  try {
    const { name, minHeadcount, maxHeadcount, discount, active } = req.body;
    const min = Number(minHeadcount);
    const max = maxHeadcount === "" || maxHeadcount == null ? null : Number(maxHeadcount);
    const percentage = Number(discount);

    if (
      !name?.trim() ||
      !Number.isInteger(min) ||
      min < 3 ||
      (max !== null && (!Number.isInteger(max) || max < min)) ||
      !Number.isFinite(percentage) ||
      percentage < 0 ||
      percentage > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter valid discount tier details.",
      });
    }

    const tier = await DiscountTier.findByIdAndUpdate(
      req.params.id,
      {
        name: name.trim(),
        minHeadcount: min,
        maxHeadcount: max,
        discount: percentage,
        active: active !== false,
      },
      { returnDocument: "after", runValidators: true },
    );

    if (!tier) {
      return res.status(404).json({
        success: false,
        message: "Discount tier not found.",
      });
    }

    return res.json({
      success: true,
      message: "Discount tier updated.",
      data: tier,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to update discount tier.",
    });
  }
};

export const deleteDiscountTier = async (req, res) => {
  try {
    const tier = await DiscountTier.findByIdAndDelete(req.params.id);

    if (!tier) {
      return res.status(404).json({
        success: false,
        message: "Discount tier not found.",
      });
    }

    return res.json({
      success: true,
      message: "Discount tier deleted.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to delete discount tier.",
    });
  }
};

export const getCustomers = async (req, res) => {
  try {
    const customers = await User.find({
      role: "customer",
      accountType: "individual",
    })
      .select("name email phone isActive createdAt")
      .sort({ createdAt: -1 });

    return res.json({ success: true, data: customers });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve customers.",
    });
  }
};

export const getCorporates = async (req, res) => {
  try {
    const corporates = await User.find({
      role: "customer",
      accountType: "corporate",
    })
      .select("name email phone corporateProfile isActive createdAt")
      .sort({ createdAt: -1 });

    return res.json({ success: true, data: corporates });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve corporate accounts.",
    });
  }
};
