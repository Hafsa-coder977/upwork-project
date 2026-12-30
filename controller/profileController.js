import mongoose from "mongoose";
import Profile from "../models/Profile.js";

export const getProfile = async (req, res) => {
  try {
    let profile = await Profile.findOne({ userId: req.user._id });

    if (!profile) {
      profile = await Profile.create({ userId: req.user._id });
    }

    return res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const {
      headline,
      skills,
      services,
      portfolio,
      industries,
      budget,
      exclusions,
      proposalPreferences,
    } = req.body;

    const updates = {};
    if (headline !== undefined) updates.headline = headline;
    if (skills !== undefined) updates.skills = skills;
    if (services !== undefined) updates.services = services;
    if (portfolio !== undefined) updates.portfolio = portfolio;
    if (industries !== undefined) updates.industries = industries;
    if (budget !== undefined) updates.budget = budget;
    if (exclusions !== undefined) updates.exclusions = exclusions;
    if (proposalPreferences !== undefined) {
      updates.proposalPreferences = proposalPreferences;
    }

    const profile = await Profile.findOneAndUpdate(
      { userId: req.user._id },
      { $set: updates, $setOnInsert: { userId: req.user._id } },
      { new: true, upsert: true, runValidators: true }
    );

    if (!profile) {
      return res.status(400).json({
        success: false,
        message: "Profile is not updated",
      });
    }

    return res.status(200).json({
      success: true,
      profile,
      message: "Profile is updated",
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

export const deleteProfile = async (req, res) => {
  try {
    const deletedProfile = await Profile.findOneAndDelete({
      userId: req.user._id,
    });

    if (!deletedProfile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const getProfileById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid profile ID",
      });
    }

    const profile = await Profile.findById(id).populate(
      "userId",
      "name email role"
    );

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const getAllProfiles = async (req, res) => {
  try {
    const profiles = await Profile.find()
      .populate("userId", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: profiles.length,
      profiles,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};


