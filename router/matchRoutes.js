import express from "express";
import { analyzeAndMatchJob, getMatches } from "../controller/matchController.js";

const MatchRouter = express.Router();

MatchRouter.get("/", getMatches);
MatchRouter.post("/job/:jobId", analyzeAndMatchJob);

export default MatchRouter;
