import mongoose from "mongoose";
import Job, { JOB_STATUSES } from "../models/Job.js";
import { normalizeJobPayload } from "../services/jobSourceService.js";

export const importJob = async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Please provide job title and description",
      });
    }

    const jobData = normalizeJobPayload(req.user._id, req.body);

    const existingJob = await Job.findOne({
      userId: req.user._id,
      fingerprint: jobData.fingerprint,
    });

    if (existingJob) {
      return res.status(200).json({
        success: true,
        duplicate: true,
        message: "Job already imported",
        job: existingJob,
      });
    }

    const job = await Job.create(jobData);

    return res.status(201).json({
      success: true,
      duplicate: false,
      message: "Job imported successfully",
      job,
    });
  } catch (error) {
    console.log(error);
    if (error.code === 11000) {
      return res.status(200).json({
        success: true,
        duplicate: true,
        message: "Job already imported",
      });
    }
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

export const getJobs = async (req, res) => {
  try {
    const filter = { userId: req.user._id };

    if (req.query.status) {
      if (!JOB_STATUSES.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid job status filter",
        });
      }
      filter.status = req.query.status;
    }

    const jobs = await Job.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const getJobById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const job = await Job.findOne({ _id: id, userId: req.user._id });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    return res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid job ID",
      });
    }

    const deletedJob = await Job.findOneAndDelete({
      _id: id,
      userId: req.user._id,
    });

    if (!deletedJob) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Job deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};