import User from "../Model/userSchema.js";

export const register = async (req, res) => {
    try {
        const { name, email, password, whatsappNumber } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide the required details",
            });
        }

        const alreadyUser = await User.findOne({ email: email.toLowerCase().trim() });
        if (alreadyUser) {
            return res.status(400).json({
                success: false,
                message: "User already exists! Please login",
            });
        }

        const newUser = await User.create({
            name,
            email,
            password,
            whatsappNumber,
            role: "freelancer",
        });

        const token = newUser.jsonWebToken();

        return res.status(201).json({
            success: true,
            message: "Registered successfully",
            token,
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                whatsappNumber: newUser.whatsappNumber,
                role: newUser.role,
            },
        });
    } catch (error) {
        console.log(error);
        if (error.name === "ValidationError") {
            const messages = Object.values(error.errors).map((val) => val.message);
            return res.status(400).json({
                success: false,
                message: messages.join(", "),
            });
        }
        return res.status(500).json({
            success: false,
            message: "Something went wrong",
        });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please enter email and password",
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase().trim(),
        }).select("+password");

        if (!existingUser) {
            return res.status(400).json({
                success: false,
                message: "User doesn't exist! Please register",
            });
        }

        const validatePassword = await existingUser.comparePassword(password);
        if (!validatePassword) {
            return res.status(401).json({
                success: false,
                message: "Please enter a valid email/password",
            });
        }

        const token = existingUser.jsonWebToken();

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: {
                id: existingUser._id,
                name: existingUser.name,
                email: existingUser.email,
                whatsappNumber: existingUser.whatsappNumber,
                role: existingUser.role,
            },
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong",
        });
    }
};

export const logout = async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.user._id, {
            $inc: { tokenVersion: 1 },
        });

        res.clearCookie("token");

        return res.status(200).json({
            success: true,
            message: "Logged out successfully",
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Logout failed",
        });
    }
};

export const getMe = async (req, res) => {
    try {
        const { _id, name, email, whatsappNumber, role } = req.user;
        const currentUser = { id: _id, name, email, whatsappNumber, role };

        return res.status(200).json({
            success: true,
            user: currentUser,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong",
        });
    }
};

export const updateAccount = async (req, res) => {
    try {
        const { name, email, whatsappNumber } = req.body;
        const updates = {};
        if (name !== undefined) updates.name = name;
        if (email !== undefined) updates.email = email;
        if (whatsappNumber !== undefined) updates.whatsappNumber = whatsappNumber;

        const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
            new: true,
            runValidators: true,
        }).select("-password");

        if (!updatedUser) {
            return res.status(400).json({
                success: false,
                message: "User is not updated",
            });
        }

        return res.status(200).json({
            success: true,
            user: updatedUser,
            message: "User is updated",
        });
    } catch (error) {
        console.log(error);
        if (error.name === "ValidationError") {
            const messages = Object.values(error.errors).map((val) => val.message);
            return res.status(400).json({
                success: false,
                message: messages.join(", "),
            });
        }
        return res.status(500).json({
            success: false,
            message: "Something went wrong",
        });
    }
};

export const deleteAccount = async (req, res) => {
    try {
        const deletedUser = await User.findByIdAndDelete(req.user._id);
        if (!deletedUser) {
            return res.status(400).json({
                success: false,
                message: "User is not deleted",
            });
        }

        return res.status(200).json({
            success: true,
            message: "User is deleted",
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Something went wrong",
        });
    }
};

export const updatePassword = async (req, res) => {
    try {
        const { oldPassword, newPassword, confirmPassword } = req.body;

        const currentUser = await User.findById(req.user._id).select("+password");
        if (!currentUser) {
            return res.status(401).json({
                success: false,
                message: "Please login first",
            });
        }

        const isOldPasswordCorrect = await currentUser.comparePassword(oldPassword);
        if (!isOldPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Old password is incorrect",
            });
        }

        if (!newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Please provide the new password twice",
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "New passwords do not match",
            });
        }

        if (oldPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: "New password must be different",
            });
        }

        currentUser.password = newPassword;
        currentUser.tokenVersion += 1;
        await currentUser.save();

        return res.status(200).json({
            success: true,
            message: "Password updated successfully! Please login again with new password!",
        });
    } catch (error) {
        console.error(error);
        if (error.name === "ValidationError") {
            const messages = Object.values(error.errors).map((val) => val.message);
            return res.status(400).json({
                success: false,
                message: messages.join(", "),
            });
        }
        return res.status(500).json({
            success: false,
            message: "Something went wrong",
        });
    }
};