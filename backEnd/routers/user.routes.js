import express from "express";
import {
  addToCart,
  deleteCart,
  getAllUsers,
  getAllUsersCount,
  getCart,
  getUser,
  loginUser,
  logoutUser,
  signupUser,
  signupUserFacebook,
  signupUserGoogle,
  updateUser,
} from "../controllers/user.controller.js";
import { authCheckMiddleware } from "../middlewares/auth.middleware.js";
import { adminCheck } from "../middlewares/admin.middleware.js";
import {
  loginLimiter,
  signupLimiter,
} from "../middlewares/rateLimiter.middleware.js";

const router = express();

router.post("/signup", signupLimiter, signupUser);
router.post("/login", loginLimiter, loginUser);
router.get("/signupGoogle", signupUserGoogle);
router.post("/signupFacebook", signupUserFacebook);
router.get("/get", authCheckMiddleware, getUser);
router.get("/getAllUsers", authCheckMiddleware, getAllUsers);
router.get("/getAllUsersCount", authCheckMiddleware, getAllUsersCount);
router.patch("/update", authCheckMiddleware, updateUser);
router.post("/logout", authCheckMiddleware, logoutUser);

// cart, favorite and order
router.post("/addtocart", authCheckMiddleware, addToCart);
router.get("/getcart", authCheckMiddleware, getCart);
router.delete("/deletecart", deleteCart);

export default router;
