import express from "express";
import { body } from "express-validator";
import {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
} from "../controllers/categoryController.js";
import { protect, authorize } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";

const router = express.Router();

router.get("/", getCategories);

router.post(
    "/",
    protect,
    authorize("admin"),
    [body("name").trim().notEmpty().withMessage("Tên danh mục là bắt buộc")],
    validate,
    createCategory
);

router.put(
    "/:id",
    protect,
    authorize("admin"),
    [body("name").optional().trim().notEmpty().withMessage("Tên danh mục không được rỗng")],
    validate,
    updateCategory
);

router.delete("/:id", protect, authorize("admin"), deleteCategory);

export default router;