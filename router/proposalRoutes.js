import express from "express";
import {
  generateProposalDraft,
  getProposals,
  updateProposal,
  approveProposal,
  rejectProposal,
} from "../controller/proposalController.js";
import protect from "../middleware/authMiddleware.js";

const proposalRouter = express.Router();

proposalRouter.get("/", protect, getProposals);
proposalRouter.post("/job/:jobId/draft", protect, generateProposalDraft);
proposalRouter.patch("/:id", protect, updateProposal);
proposalRouter.post("/:id/approve", protect, approveProposal);
proposalRouter.post("/:id/reject", protect, rejectProposal);

export default proposalRouter;
