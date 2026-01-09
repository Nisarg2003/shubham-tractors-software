import express from "express";
import {
  getAllUsers,
  loginUser,
  registerUser,
} from "../Controller/userController.js";

const router = express.Router();

router.post("/login", loginUser);

router.post("/register", registerUser);

router.get("/getAllUsers", getAllUsers);

export default router;
