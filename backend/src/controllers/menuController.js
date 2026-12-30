import Menu from "../models/Menu.js";

const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function isValidMealSchedule(schedule) {
  if (!Array.isArray(schedule) || schedule.length !== 5) return false;
  const seen = new Set();
  for (const entry of schedule) {
    if (!entry || !weekdays.includes(entry.day)) return false;
    if (!entry.meal || typeof entry.meal !== "string") return false;
    if (seen.has(entry.day)) return false;
    seen.add(entry.day);
  }
  return seen.size === 5;
}

export const getMenus = async (req, res) => {
  try {
    const menus = await Menu.find({ isActive: true })
      .populate({
        path: "items",
        match: { isAvailable: true },
        populate: { path: "category", select: "name" },
      })
      .populate({
        path: "mealSchedule.meal",
        select: "name price image isAvailable",
      });
    res.json({ success: true, menus });
  } catch (error) {
    res.status(500).json({ success: false, message: "Could not fetch menus" });
  }
};

export const getAllMenus = async (req, res) => {
  try {
    const menus = await Menu.find()
      .populate({
        path: "items",
        populate: { path: "category", select: "name" },
      })
      .populate({
        path: "mealSchedule.meal",
        select: "name price image isAvailable",
      })
      .sort({ createdAt: -1 });
    res.json({ success: true, menus });
  } catch (error) {
    res.status(500).json({ success: false, message: "Could not fetch menus" });
  }
};

export const createMenu = async (req, res) => {
  try {
    const { name, description = "", mealSchedule = [], items = [], isActive = true } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ success: false, message: "Menu name is required" });
    }

    if (!isValidMealSchedule(mealSchedule)) {
      return res.status(400).json({
        success: false,
        message: "Provide one meal (FoodItem id) for each weekday Monday through Friday.",
      });
    }

    const menu = await Menu.create({
      name: name.trim(),
      description: String(description || ""),
      mealSchedule,
      items,
      isActive,
    });

    const populated = await Menu.findById(menu._id)
      .populate({ path: "mealSchedule.meal", select: "name price image" })
      .populate({ path: "items", populate: { path: "category", select: "name" } });

    res.status(201).json({ success: true, menu: populated });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message || "Could not create menu" });
  }
};

export const updateMenu = async (req, res) => {
  try {
    const updates = {};
    const { name, description, mealSchedule, items, isActive } = req.body;

    if (name !== undefined) {
      if (!String(name).trim()) {
        return res.status(400).json({ success: false, message: "Menu name cannot be empty" });
      }
      updates.name = String(name).trim();
    }

    if (description !== undefined) updates.description = String(description || "");

    if (mealSchedule !== undefined) {
      if (!isValidMealSchedule(mealSchedule)) {
        return res.status(400).json({
          success: false,
          message: "Provide one meal (FoodItem id) for each weekday Monday through Friday.",
        });
      }
      updates.mealSchedule = mealSchedule;
    }

    if (items !== undefined) updates.items = items;

    if (isActive !== undefined) updates.isActive = Boolean(isActive);

    const menu = await Menu.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: "after",
      runValidators: true,
    })
      .populate({ path: "mealSchedule.meal", select: "name price image" })
      .populate({ path: "items", populate: { path: "category", select: "name" } });

    if (!menu) {
      return res.status(404).json({ success: false, message: "Menu not found" });
    }

    res.json({ success: true, menu });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message || "Could not update menu" });
  }
};

export const deleteMenu = async (req, res) => {
  try {
    const menu = await Menu.findByIdAndDelete(req.params.id);
    if (!menu) {
      return res.status(404).json({ success: false, message: "Menu not found" });
    }
    res.locals.recordName = menu.name;
    res.json({ success: true, message: "Menu deleted" });
  } catch (error) {
    res.status(400).json({ success: false, message: "Could not delete menu" });
  }
};
