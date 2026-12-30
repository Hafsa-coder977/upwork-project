import express from 'express';
import connect from "./db.js";
import dotenv from "dotenv";
import userRouter from './router/userRouter.js';
import profileRouter from './router/profile.js';
import jobRouter from './router/jobRoutes.js';
import matchRouter from './router/matchRoutes.js';
import proposalRouter from './router/proposalRoutes.js';
import notificationRouter from './router/notificationRoutes.js';
dotenv.config()
const app = express();
app.use(express.json());
app.use("/api/user", userRouter);
app.use("/api/profile", profileRouter)
app.use("/api/notifications", notificationRouter);
app.use("/api/jobs", jobRouter);
app.use("/api/matches", matchRouter);
app.use("/api/proposals", proposalRouter);
app.listen(3000, () => {
    console.log('Server is running on port 3000');
}
)
connect()
