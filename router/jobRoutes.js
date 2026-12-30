import express from "express";
import {
  importJob,
  getJobs,
  getJobById,
  deleteJob,
} from "../controller/jobController.js";

const JobRouter= express.Router();

JobRouter.post("/import",  importJob);
JobRouter.get("/",  getJobs);
JobRouter.get("/:id", getJobById);
JobRouter.delete("/:id",  deleteJob);

export default JobRouter;

