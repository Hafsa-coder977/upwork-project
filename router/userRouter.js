import express from "express";
import { register, login, logout, getMe, updateAccount, deleteAccount, updatePassword } from "../controller/userController.js";
const userRouter = express.Router();

userRouter.post("/register", register);
userRouter.post("/login", login);
userRouter.post("/logout", logout);
userRouter.get("/me", getMe);
userRouter.put("/update", updateAccount);
userRouter.delete("/delete", deleteAccount);
userRouter.put("/update/password", updatePassword);

export default userRouter;

/*
    register-api  --> POST  -> http://localhost:3000/api/user/register
    login-api  --> POST --> http://localhost:3000/api/user/login

*/S