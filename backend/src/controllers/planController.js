import { catalogue, validatePlan } from "../services/planSchedule.js";
import Plan from "../models/Plan.js";

export const getPublicPlans = async (req, res) => {
  try {
    if (req.query.summary === "1") {
      const plans = await Plan.find({active:true}).sort({weeklyPrice:1}).lean();
      const data = await catalogue(plans,false,true);
      return res.json({plans:data.plans.map(({id,name,description,cover})=>({id,name,description,cover}))});
    }
    const plans = await Plan.find({ active: true }).sort({ name: 1 }).lean();
    const data = await catalogue(plans, false);

    res.status(200).json({
      success: true,
      count: data.plans.length,
      ...data,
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
    const plans = await Plan.find().sort({ name: 1 }).lean();
    const data = await catalogue(plans, true);

    res.status(200).json({
      success: true,
      count: data.plans.length,
      ...data,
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
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalizedId))
      return res.status(400).json({message:"Use letters, numbers and hyphens in the plan ID."});

    const existingPlan = await Plan.findOne({
      $or: [{ id: normalizedId }, { name: String(name).trim() }],
    });

    if (existingPlan) {
      return res.status(409).json({
        success: false,
        message: "A plan with this ID or name already exists.",
      });
    }

    const plan = new Plan({
      schedule: req.body.schedule, cover: req.body.cover,
      id: normalizedId,
      name: String(name).trim(),
      description,
      features,
      meals,
      weeklyPrice,
      monthlyPrice,
      active,
    });

    await validatePlan(plan);
    await plan.save();
    res.status(201).json({
      success: true,
      message: "Plan created successfully.",
      plan,
    });
  } catch (error) {
    if (error.status === 409 || error.name === "ValidationError") return res.status(409).json({message:error.message});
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
      "schedule", "cover", "name",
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

    const current = await Plan.findOne({id}).lean();
    if (!current) return res.status(404).json({message:"Plan not found."});
    await validatePlan({...current, ...updates});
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
    if (error.status === 409 || error.name === "ValidationError") return res.status(409).json({message:error.message});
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
