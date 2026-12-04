import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            match: [
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                "Enter a valid email address",
            ],
        },
        password: {
            type: String,
            required: true,
            minLength: [8, "minimum 8 characters"],
            match: [
                /[^A-Za-z0-9\s]/,
                "Password must contain at least one special character",
            ],
        },
        whatsappNumber: {
            type: String,
            trim: true,
            match: [
                /^\d{10,15}$/,
                "Enter your WhatsApp number (digits only)",
            ],
        },
        role: {
            type: String,
            enum: ["freelancer", "admin", "User", "Admin"],
            default: "freelancer",
        },
        tokenVersion: {
            type: Number,
            default: 0,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        resetPasswordToken: String,
        resetPasswordExpire: Date,
    },
    { timestamps: true }
);

userSchema.pre("save", async function () {
    if (!this.isModified("password")) {
        return;
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.jsonWebToken = function () {
    const secret = process.env.JWT_SECRET || process.env.SECRET;
    return jwt.sign({ sub: this._id.toString(), id: this._id.toString(), tokenVersion: this.tokenVersion }, process.env.JWT_SECRET, { expiresIn: "2d" });
};

userSchema.methods.getResetPasswordToken = function () {
    const resetToken = crypto.randomBytes(20).toString("hex");
    this.resetPasswordToken = crypto.createHash("sha256").update(resetToken).digest("hex");
    this.resetPasswordExpire = new Date(Date.now() + 10 * 60 * 1000);
    return resetToken;
};

const User = mongoose.model("User", userSchema);

export default User;