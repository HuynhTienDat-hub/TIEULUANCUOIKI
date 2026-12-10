import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import { EMAIL_DOMAIN, isSchoolEmail } from "../config/constants.js";

await connectDB();

const users = await User.find();
for (const u of users) {
    if (isSchoolEmail(u.email)) continue;

    const newEmail = `${u.email.split("@")[0]}@${EMAIL_DOMAIN}`;
    if (await User.exists({ email: newEmail })) {
        console.log("Bỏ qua (trùng email mới):", u.email);
        continue;
    }

    await User.updateOne({ _id: u._id }, { $set: { email: newEmail } });
    console.log("Đã đổi:", u.email, "->", newEmail);
}

await mongoose.disconnect();