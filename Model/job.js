import mongoose from "mongoose";

const JOB_STATUSES = [
  "RECEIVED",
  "ANALYZED",
  "SCORED",
  "MATCHED",
  "PROPOSAL_DRAFTED",
  "AWAITING_APPROVAL",
  "APPROVED",
  "MANUALLY_SUBMITTED",
];

const jobSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    source: {
      type: String,
      enum: ["manual", "api", "webhook"],
      default: "manual",
    },
    sourceUrl: {
      type: String,
      trim: true,
      default: "",
    },
    budgetType: {
      type: String,
      enum: ["hourly", "fixed", "unknown"],
      default: "unknown",
    },
    budgetMin: {
      type: Number,
      default: null,
    },
    budgetMax: {
      type: Number,
      default: null,
    },
    currency: {
      type: String,
      default: "USD",
      trim: true,
    },
    skillsRequired: {
      type: [String],
      default: [],
    },
    clientMeta: {
      paymentVerified: { type: Boolean, default: false },
      totalSpent: { type: Number, default: 0 },
      rating: { type: Number, default: 0 },
      hiresCount: { type: Number, default: 0 },
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
    fingerprint: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: JOB_STATUSES,
      default: "RECEIVED",
      index: true,
    },
  },
  { timestamps: true }
);

// Prevent duplicate job imports per user while allowing separate users to track the same post
jobSchema.index({ userId: 1, fingerprint: 1 }, { unique: true });

const Job = mongoose.model("Job", jobSchema);

export { JOB_STATUSES };
export default Job;