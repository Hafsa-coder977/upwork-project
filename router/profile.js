import express from "express";
import {
  getProfile,
  updateProfile,
  deleteProfile,
  getProfileById,
  getAllProfiles,
} from "../controllers/profileController.js";
import protect from "../middleware/authMiddleware.js";

const profileRouter = express.Router();

// Current user's profile (1:1 with User)
profileRouter.get("/", protect, getProfile);
profileRouter.put("/", protect, updateProfile);
profileRouter.delete("/", protect, deleteProfile);

// Admin / lookup routes (keep /all above /:id)
profileRouter.get("/all", protect, getAllProfiles);
profileRouter.get("/:id", protect, getProfileById);

export default profileRouterS;

