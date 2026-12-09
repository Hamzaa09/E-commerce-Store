import express from "express";
import jwt from "jsonwebtoken";
import store from "../store/memory.store.js";
import {
  hashToken,
  issueTokens,
  refreshCookieOptions,
} from "../utilities/jwtToken.js";
import { UserModel } from "../models/users.model.js";
import { asyncHandler } from "../utilities/asyncHandler.utility.js";

const router = express.Router();

export const clearCookieOpts = {
  ...refreshCookieOptions,
  maxAge: undefined,
};

router.post(
  "/refresh",
  asyncHandler(async (req, res, next) => {
    const token = req.cookies.refreshToken;
    if (!token) return next(new ErrorHandler("No refresh Token!", 401));

    let payload;
    try {
      payload = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    } catch {
      res.clearCookie("refreshToken", clearCookieOpts);
      return next(new ErrorHandler("No refresh Token!", 401));
    }

    const hash = hashToken(token);
    const stored = store.find(hash);

    if (!stored || stored.revoked) {
      res.clearCookie("refreshToken", clearCookieOpts);
      store.revokeFamily(payload.family);
      return next(
        new ErrorHandler("Token reuse detected, Login again please!", 403),
      );
    }

    store.revoke(hash);

    const user = await UserModel.findById(payload?.id);
    if (!user) return next(new ErrorHandler("No User found!", 401));

    const accessToken = await issueTokens(res, user, payload.family);
    res.json({ accessToken });
  }),
);

export default router;
