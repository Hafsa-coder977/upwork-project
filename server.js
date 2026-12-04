import express from 'express';
import connect from "./db.js";
import dotenv from "dotenv";
import userRouter from './router/userRouter.js';
dotenv.config()
const app = express();
app.use(express.json());
app.use("/api/user", userRouter);
app.listen(3000, () => {
    console.log('Server is running on port 3000');
}
)
connect()