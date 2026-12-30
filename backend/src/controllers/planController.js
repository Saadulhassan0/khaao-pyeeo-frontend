import Plan from "../models/Plan.js";

export const getPublicPlans = async (req, res) => {
  try {
    const plans = await Plan.find({ active: true }).sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: plans.length,
      plans,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch plans.",
      error: error.message,
    });
  }
};

export const getAllPlans = async (req, res) => {
  try {
    const plans = await Plan.find().sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: plans.length,
      plans,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch plans.",
      error: error.message,
    });
  }
};

export const createPlan = async (req, res) => {
  try {
    const {
      id,
      name,
      description = "",
      features = "",
      meals = "",
      weeklyPrice = null,
      monthlyPrice = null,
      active = true,
    } = req.body;

    if (!id || !name) {
      return res.status(400).json({
        success: false,
        message: "Plan ID and name are required.",
      });
    }

    const normalizedId = String(id).trim().toLowerCase();

    const existingPlan = await Plan.findOne({
      $or: [{ id: normalizedId }, { name: String(name).trim() }],
    });

    if (existingPlan) {
      return res.status(409).json({
        success: false,
        message: "A plan with this ID or name already exists.",
      });
    }

    const plan = await Plan.create({
      id: normalizedId,
      name: String(name).trim(),
      description,
      features,
      meals,
      weeklyPrice,
      monthlyPrice,
      active,
    });

    res.status(201).json({
      success: true,
      message: "Plan created successfully.",
      plan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create plan.",
      error: error.message,
    });
  }
};

export const updatePlan = async (req, res) => {
  try {
    const { id } = req.params;

    const allowedFields = [
      "name",
      "description",
      "features",
      "meals",
      "weeklyPrice",
      "monthlyPrice",
      "active",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update.",
      });
    }

    const plan = await Plan.findOneAndUpdate(
      { id },
      { $set: updates },
      { returnDocument: "after", runValidators: true },
    );

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Plan not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Plan updated successfully.",
      plan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update plan.",
      error: error.message,
    });
  }
};

export const deletePlan = async (req, res) => {
  try {
    const plan = await Plan.findOneAndDelete({
      id: req.params.id,
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Plan not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Plan deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete plan.",
      error: error.message,
    });
  }
};
