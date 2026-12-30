import mongoose from "mongoose";
import Job from "../models/Job.js";
import Profile from "../models/Profile.js";
import Portfolio from "../models/Portfolio.js";
import JobMatch from "../models/JobMatch.js";
import { analyzeJobText } from "../services/jobAnalysisService.js";
import { scoreJobAgainstUser } from "../services/matchingService.js";

export const analyzeAndMatchJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const job = await Job.findOne({ _id: jobId, userId: req.user._id });
    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    const [profile, portfolios] = await Promise.all([
      Profile.findOne({ userId: req.user._id }),
      Portfolio.find({ userId: req.user._id }),
    ]);

    const { detectedSkills, redFlags } = analyzeJobText(
      job,
      profile?.exclusions || []
    );

    const scoring = scoreJobAgainstUser({
      job,
      profile,
      portfolios,
      detectedSkills,
      redFlags,
    });

    const match = await JobMatch.findOneAndUpdate(
      { userId: req.user._id, jobId: job._id },
      {
        $set: {
          ...scoring,
          analyzedAt: new Date(),
        },
      },
      { new: true, upsert: true, runValidators: true }
    );

    job.status = scoring.isEligibleForDraft ? "MATCHED" : "SCORED";
    await job.save();

    return res.status(200).json({
      success: true,
      message: "Job analyzed and matched",
      match,
      jobStatus: job.status,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const getMatches = async (req, res) => {
  try {
    const matches = await JobMatch.find({ userId: req.user._id })
      .populate("jobId", "title budgetType budgetMin budgetMax status publishedAt")
      .sort({ matchScore: -1, createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: matches.length,
      matches,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};