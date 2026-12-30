import mongoose from "mongoose";

const jobMatchSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
      index: true,
    },
    matchScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    breakdown: {
      skillMatch: { type: Number, default: 0 },
      projectRelevance: { type: Number, default: 0 },
      budgetFit: { type: Number, default: 0 },
      clientQuality: { type: Number, default: 0 },
      freshness: { type: Number, default: 0 },
    },
    matchedSkills: {
      type: [String],
      default: [],
    },
    missingSkills: {
      type: [String],
      default: [],
    },
    matchedPortfolioIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Portfolio",
      },
    ],
    redFlags: {
      type: [String],
      default: [],
    },
    recommendation: {
      type: String,
      enum: ["STRONG_MATCH", "REVIEW", "SKIP"],
      default: "REVIEW",
    },
    thresholdUsed: {
      type: Number,
      default: 70,
    },
    isEligibleForDraft: {
      type: Boolean,
      default: false,
    },
    analyzedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

jobMatchSchema.index({ userId: 1, jobId: 1 }, { unique: true });

const JobMatch = mongoose.model("JobMatch", jobMatchSchema);

export default JobMatch;