import express from "express";
import { getTeacherStats, getAdminStats } from "../controllers/statsController.js";
import { protect, authorize } from "../middlewares/auth.js";

const router = express.Router();

router.get("/teacher", protect, authorize("teacher"), getTeacherStats);

router.get("/admin", protect, authorize("admin"), getAdminStats);

export default router;