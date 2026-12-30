import express from "express";
import {
  sendTestNotification,
  notifyJobMatch,
  getNotifications,
} from "../controllers/notificationController.js";
import protect from "../middleware/authMiddleware.js";

const notificationRouter = express.Router();

notificationRouter.get("/", protect, getNotifications);
notificationRouter.post("/test", protect, sendTestNotification);
notificationRouter.post("/job/:jobId", protect, notifyJobMatch);

export default notificationRouter;