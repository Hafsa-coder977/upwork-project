import mongoose from "mongoose";

const revisionSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: true,
    },
    editedBy: {
      type: String,
      enum: ["system", "user"],
      default: "user",
    },
    note: {
      type: String,
      trim: true,
      default: "",
    },
    savedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const proposalSchema = new mongoose.Schema(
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
    matchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobMatch",
      required: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    groundedPortfolioIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Portfolio",
      },
    ],
    status: {
      type: String,
      enum: ["DRAFT", "AWAITING_APPROVAL", "APPROVED", "REJECTED", "MANUALLY_SUBMITTED"],
      default: "AWAITING_APPROVAL",
      index: true,
    },
    revisionHistory: {
      type: [revisionSchema],
      default: [],
    },
    approvedAt: {
      type: Date,
      default: null,
    },
    submittedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// One active proposal draft per user & job (prevents duplicate drafts on retries)
proposalSchema.index({ userId: 1, jobId: 1 }, { unique: true });

const Proposal = mongoose.model("Proposal", proposalSchema);

export default Proposal;