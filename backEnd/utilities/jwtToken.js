import jwt from "jsonwebtoken";
import crypto from "crypto";
import { store } from "../store/redis.store.js";

export const generateToken = (res, user, statusCode) => {
  // token generation
  const tokenData = {
    _id: user?._id,
  };

  const token = jwt.sign(tokenData, process.env.JWT_TOKEN_SECRET, {
    expiresIn: process.env.JWT_TOKEN_PERIOD,
  });

  const options = {
    expires: new Date(
      Date.now() + process.env.JWT_TOKEN_PERIOD_LIMIT * 24 * 60 * 60 * 1000,
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV == "production" ? "none" : "lax",
  };

  res.status(statusCode).cookie("token", token, options).json({
    success: true,
    response: {
      user,
      token,
    },
  });
};

export const hashToken = (t) =>
  crypto.createHash("sha256").update(t).digest("hex");

const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const generateAccessToken = (user) =>
  jwt.sign({ id: user._id }, process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: "15m",
  });

const generateRefreshToken = (user, family) =>
  jwt.sign(
    { id: user._id, family, jti: crypto.randomUUID() },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: "7d",
    },
  );

export const refreshCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: REFRESH_TTL_MS,
};

export const issueTokens = async (res, user, family = crypto.randomUUID()) => {
  const refreshToken = generateRefreshToken(user, family);

  await store.save({
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    family,
  });

  res.cookie("refreshToken", refreshToken, refreshCookieOptions);
  return generateAccessToken(user);
};
