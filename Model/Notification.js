import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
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
      index: true,
      default: null,
    },
    proposalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Proposal",
      default: null,
    },
    channel: {
      type: String,
      enum: ["whatsapp"],
      default: "whatsapp",
    },
    recipient: {
      type: String,
      required: true,
      trim: true,
    },
    eventType: {
      type: String,
      enum: ["MATCH_ALERT", "PROPOSAL_READY", "TEST_ALERT"],
      required: true,
    },
    payloadPreview: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["PENDING", "SENT", "FAILED", "SKIPPED"],
      default: "PENDING",
      index: true,
    },
    providerMessageId: {
      type: String,
      default: "",
    },
    errorMessage: {
      type: String,
      default: "",
    },
    idempotencyKey: {
      type: String,
      required: true,
      unique: true,
    },
    sentAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;