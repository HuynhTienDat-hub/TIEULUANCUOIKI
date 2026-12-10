import express from "express";
import { body } from "express-validator";
import { deleteAnswer, acceptAnswer } from "../controllers/qaController.js";
import { protect } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";

const router = express.Router();

router.use(protect);

router.delete("/:id", deleteAnswer);

router.patch(
    "/:id/accept",
    [body("accepted").optional().isBoolean().withMessage("Giá trị không hợp lệ").toBoolean()],
    validate,
    acceptAnswer
);

export default router;