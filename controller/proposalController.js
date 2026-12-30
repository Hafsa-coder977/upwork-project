import mongoose from "mongoose";
import Job from "../models/Job.js";
import Profile from "../models/Profile.js";
import Portfolio from "../models/Portfolio.js";
import JobMatch from "../models/JobMatch.js";
import Proposal from "../models/Proposal.js";
import { buildGroundedProposalDraft } from "../services/proposalService.js";

export const generateProposalDraft = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(400).json({ success: false, message: "Invalid job ID" });
    }

    const [job, match, profile, portfolios] = await Promise.all([
      Job.findOne({ _id: jobId, userId: req.user._id }),
      JobMatch.findOne({ jobId, userId: req.user._id }),
      Profile.findOne({ userId: req.user._id }),
      Portfolio.find({ userId: req.user._id }),
    ]);

    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    if (!match) {
      return res.status(400).json({
        success: false,
        message: "Analyze and match this job before drafting a proposal",
      });
    }

    if (!match.isEligibleForDraft) {
      return res.status(400).json({
        success: false,
        message: "Job did not pass threshold or has red flags",
        redFlags: match.redFlags,
        matchScore: match.matchScore,
      });
    }

    const existing = await Proposal.findOne({ userId: req.user._id, jobId });
    if (existing) {
      return res.status(200).json({
        success: true,
        duplicate: true,
        message: "Proposal draft already exists",
        proposal: existing,
      });
    }

    const { content, groundedPortfolioIds } = buildGroundedProposalDraft({
      job,
      profile,
      match,
      portfolios,
    });

    const proposal = await Proposal.create({
      userId: req.user._id,
      jobId: job._id,
      matchId: match._id,
      content,
      groundedPortfolioIds,
      status: "AWAITING_APPROVAL",
      revisionHistory: [{ content, editedBy: "system", note: "Initial grounded draft" }],
    });

    job.status = "AWAITING_APPROVAL";
    await job.save();

    return res.status(201).json({
      success: true,
      duplicate: false,
      message: "Proposal draft generated",
      proposal,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

export const getProposals = async (req, res) => {
  try {
    const proposals = await Proposal.find({ userId: req.user._id })
      .populate("jobId", "title status sourceUrl")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: proposals.length,
      proposals,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

export const updateProposal = async (req, res) => {
  try {
    const { id } = req.params;
    const { content, note } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid proposal ID" });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: "Proposal content is required" });
    }

    const proposal = await Proposal.findOne({ _id: id, userId: req.user._id });
    if (!proposal) {
      return res.status(404).json({ success: false, message: "Proposal not found" });
    }

    proposal.content = content.trim();
    proposal.revisionHistory.push({
      content: proposal.content,
      editedBy: "user",
      note: note || "Manual edit",
    });

    await proposal.save();

    return res.status(200).json({
      success: true,
      message: "Proposal updated",
      proposal,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

export const approveProposal = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid proposal ID" });
    }

    const proposal = await Proposal.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { status: "APPROVED", approvedAt: new Date() },
      { new: true }
    );

    if (!proposal) {
      return res.status(404).json({ success: false, message: "Proposal not found" });
    }

    await Job.findOneAndUpdate(
      { _id: proposal.jobId, userId: req.user._id },
      { status: "APPROVED" }
    );

    return res.status(200).json({
      success: true,
      message: "Proposal approved for manual Upwork submission",
      proposal,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};

export const rejectProposal = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid proposal ID" });
    }

    const proposal = await Proposal.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { status: "REJECTED" },
      { new: true }
    );

    if (!proposal) {
      return res.status(404).json({ success: false, message: "Proposal not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Proposal rejected",
      proposal,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Something went wrong" });
  }
};