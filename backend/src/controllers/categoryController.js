
const categoryModel = require("../models/categoryModel");

// Create Category
const addCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    const category = await categoryModel.createCategory(
      name.trim(),
      description?.trim() || null
    );

    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      category,
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "This category already exists.",
      });
    }

    console.error("Create category error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create category.",
    });
  }
};

// Get All Categories
const getCategories = async (req, res) => {
  try {
    const categories = await categoryModel.getAllCategories();

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    console.error("Get categories error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch categories.",
    });
  }
};

// Get Category By ID
const getCategory = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const category = await categoryModel.getCategoryById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({
      success: true,
      category,
    });
  } catch (error) {
    console.error("Get category error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch category.",
    });
  }
};




// Get Category Statistics
const getCategoryStatistics = async (req, res) => {
  try {
    const statistics = await categoryModel.getCategoryStatistics();

    return res.status(200).json({
      success: true,
      count: statistics.length,
      statistics,
    });
  } catch (error) {
    console.error("Get category statistics error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch category statistics.",
    });
  }
};


// Update Category
const editCategory = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, description } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category name is required.",
      });
    }

    const category = await categoryModel.updateCategory(
      id,
      name.trim(),
      description?.trim() || null
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      category,
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "This category name already exists.",
      });
    }

    console.error("Update category error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update category.",
    });
  }
};


// Delete Category
const removeCategory = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    // First, find the category
    const existingCategory = await categoryModel.getCategoryById(id);

    if (!existingCategory) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    // Check whether courses are using this category
    const inUse = await categoryModel.hasCourses(existingCategory.name);

    if (inUse) {
      return res.status(409).json({
        success: false,
        message:
          "Cannot delete this category because one or more courses are using it. Update those courses first.",
      });
    }

    // Delete the category if it is not in use
    const category = await categoryModel.deleteCategory(id);

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully.",
      category,
    });
  } catch (error) {
    console.error("Delete category error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete category.",
    });
  }
};


module.exports = {
  addCategory,
  getCategories,
  getCategory,
  editCategory,
  removeCategory,
  getCategoryStatistics,
};
