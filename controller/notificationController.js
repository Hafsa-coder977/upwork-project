import mongoose from "mongoose";
import Job from "../models/Job.js";
import JobMatch from "../models/JobMatch.js";
import Proposal from "../models/Proposal.js";
import Notification from "../models/Notification.js";
import {
  formatMatchAlertMessage,
  sendWhatsAppCloudMessage,
  logAuditEvent,
} from "../services/whatsappService.js";

export const sendTestNotification = async (req, res) => {
  try {
    const recipient = req.body.whatsappNumber || req.user.whatsappNumber;
    if (!recipient) {
      return res.status(400).json({
        success: false,
        message: "No WhatsApp number found on user account or request",
      });
    }

    const body =
      req.body.message ||
      "Test alert: Your Upwork Opportunity Agent WhatsApp channel is connected.";
    const idempotencyKey = `test:${req.user._id}:${Date.now()}`;

    const notification = await Notification.create({
      userId: req.user._id,
      channel: "whatsapp",
      recipient,
      eventType: "TEST_ALERT",
      payloadPreview: body,
      idempotencyKey,
      status: "PENDING",
    });

    const result = await sendWhatsAppCloudMessage({ to: recipient, body });

    notification.status = result.skipped ? "SKIPPED" : result.ok ? "SENT" : "FAILED";
    notification.providerMessageId = result.messageId || "";
    notification.errorMessage = result.error || "";
    notification.sentAt = result.ok ? new Date() : null;
    await notification.save();

    await logAuditEvent({
      userId: req.user._id,
      action: "WHATSAPP_TEST_NOTIFICATION",
      entityType: "Notification",
      entityId: notification._id,
      meta: { status: notification.status },
    });

    return res.status(result.ok ? 200 : 202).json({
      success: result.ok,
      notification,
      error: result.error || undefined,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

export const notifyJobMatch = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({ success: false, message: "Invalid job ID" });
    }

    const recipient = req.user.whatsappNumber;
    if (!recipient) {
      return res.status(400).json({
        success: false,
        message: "Add whatsappNumber to your User account first",
      });
    }

    const [job, match, proposal] = await Promise.all([
      Job.findOne({ _id: jobId, userId: req.user._id }),
      JobMatch.findOne({ jobId, userId: req.user._id }),
      Proposal.findOne({ jobId, userId: req.user._id }),
    ]);

    if (!job || !match) {
      return res.status(404).json({
        success: false,
        message: "Job or JobMatch not found",
      });
    }

    const eventType = proposal ? "PROPOSAL_READY" : "MATCH_ALERT";
    const idempotencyKey = `${eventType}:${req.user._id}:${job._id}`;

    const existing = await Notification.findOne({ idempotencyKey });
    if (existing && existing.status === "SENT") {
      return res.status(200).json({
        success: true,
        duplicate: true,
        message: "WhatsApp alert already sent for this job",
        notification: existing,
      });
    }

    const body = formatMatchAlertMessage({ job, match, proposal });

    const notification =
      existing ||
      (await Notification.create({
        userId: req.user._id,
        jobId: job._id,
        proposalId: proposal?._id || null,
        channel: "whatsapp",
        recipient,
        eventType,
        payloadPreview: body,
        idempotencyKey,
        status: "PENDING",
      }));

    const result = await sendWhatsAppCloudMessage({ to: recipient, body });

    notification.status = result.skipped ? "SKIPPED" : result.ok ? "SENT" : "FAILED";
    notification.providerMessageId = result.messageId || "";
    notification.errorMessage = result.error || "";
    notification.sentAt = result.ok ? new Date() : null;
    await notification.save();

    await logAuditEvent({
      userId: req.user._id,
      action: "WHATSAPP_JOB_ALERT",
      entityType: "Notification",
      entityId: notification._id,
      meta: { jobId: job._id, matchScore: match.matchScore, status: notification.status },
    });

    return res.status(result.ok ? 200 : 202).json({
      success: result.ok,
      notification,
      error: result.error || undefined,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id })
      .populate("jobId", "title status")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: notifications.length,
      notifications,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};