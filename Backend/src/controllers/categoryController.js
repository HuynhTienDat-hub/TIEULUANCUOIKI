import mongoose from "mongoose";
import Category from "../models/Category.js";
import Course from "../models/Course.js";
import asyncHandler from "../utils/asyncHandler.js";
import { logAudit } from "../utils/logAudit.js";

const checkId = (id, res) => {
    if (!mongoose.isValidObjectId(id)) {
        res.status(400);
        throw new Error("ID không hợp lệ");
    }
};

// GET /api/categories  (công khai)
export const getCategories = asyncHandler(async (req, res) => {
    const [categories, counts] = await Promise.all([
        Category.find().sort({ name: 1 }).lean(),
        Course.aggregate([{ $group: { _id: "$category", total: { $sum: 1 } } }]),
    ]);
    const countMap = new Map(counts.map((c) => [c._id.toString(), c.total]));

    res.json({
        success: true,
        data: categories.map((c) => ({ ...c, courseCount: countMap.get(c._id.toString()) || 0 })),
    });
});

// POST /api/categories
export const createCategory = asyncHandler(async (req, res) => {
    const { name, description } = req.body;

    const exists = await Category.findOne({ name });
    if (exists) {
        res.status(400);
        throw new Error("Danh mục đã tồn tại");
    }

    const category = await Category.create({ name, description });

    await logAudit(req, "category.created", {
        targetType: "category",
        targetId: category._id,
        targetLabel: category.name,
    });

    res.status(201).json({ success: true, data: category });
});

// PUT /api/categories/:id
export const updateCategory = asyncHandler(async (req, res) => {
    checkId(req.params.id, res);

    const category = await Category.findById(req.params.id);
    if (!category) {
        res.status(404);
        throw new Error("Không tìm thấy danh mục");
    }

    const { name, description } = req.body;

    if (name && name !== category.name) {
        const duplicate = await Category.findOne({ name });
        if (duplicate) {
            res.status(400);
            throw new Error("Tên danh mục đã tồn tại");
        }
        category.name = name;
    }
    if (description !== undefined) category.description = description;

    await category.save();

    await logAudit(req, "category.updated", {
        targetType: "category",
        targetId: category._id,
        targetLabel: category.name,
    });

    res.json({ success: true, data: category });
});

// DELETE /api/categories/:id
export const deleteCategory = asyncHandler(async (req, res) => {
    checkId(req.params.id, res);

    const category = await Category.findById(req.params.id);
    if (!category) {
        res.status(404);
        throw new Error("Không tìm thấy danh mục");
    }

    await category.deleteOne();

    await logAudit(req, "category.deleted", {
        targetType: "category",
        targetId: category._id,
        targetLabel: category.name,
    });

    res.json({ success: true, message: "Đã xóa danh mục" });
});