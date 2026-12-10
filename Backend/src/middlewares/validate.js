import { validationResult } from "express-validator";
import { removeReqFile } from "../utils/file.js";

const validate = async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        await removeReqFile(req.file);
        return res.status(400).json({
            success: false,
            message: errors.array()[0].msg,
            errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
        });
    }
    next();
};

export default validate;