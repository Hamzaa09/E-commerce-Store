import { UserModel } from "../models/users.model.js";
import { ProductModel } from "../models/products.model.js";
import { asyncHandler } from "../utilities/asyncHandler.utility.js";
import bcrypt from "bcrypt";
import {
  generateToken,
  hashToken,
  issueTokens,
} from "../utilities/jwtToken.js";
import ErrorHandler from "../utilities/customError.utility.js";
import { oauth2client } from "../utilities/googleAuth.utility.js";
import axios from "axios";
import { google } from "googleapis";
import { store } from "../store/redis.store.js";
import { clearCookieOpts } from "../routers/refresh.route.js";

export const signupUser = asyncHandler(async (req, res, next) => {
  const { userName, password, email } = req.body;

  const checkUser = await UserModel.findOne({ email });
  if (checkUser) {
    return next(new ErrorHandler("User found with the same Email!", 409));
  }
  const encryptedPass = await bcrypt.hash(password, 13);

  const user = await UserModel.create({
    userName,
    email,
    password: encryptedPass,
  });

  const accessToken = await issueTokens(res, user);

  res.status(200).json({
    success: true,
    user,
    accessToken,
  });
});

export const loginUser = asyncHandler(async (req, res, next) => {
  const { password, email } = req.body;

  const user = await UserModel.findOne({ email });

  if (!user) return next(new ErrorHandler("Invalid Credentials!", 400));

  if (user && !user.password) {
    const provider =
      user.login_with && user.login_with !== "local"
        ? user.login_with
        : "Google/Facebook";
    return next(
      new ErrorHandler(
        `You signed in using ${provider},\nUse ${provider} option.`,
        400,
      ),
    );
  }

  if (!(await bcrypt.compare(password, user.password)))
    return next(new ErrorHandler("Invalid Credentials!", 400));

  const accessToken = await issueTokens(res, user);

  res.status(200).json({
    success: true,
    user,
    accessToken,
  });
});

export const updateUser = asyncHandler(async (req, res, next) => {
  const userId = req.user?.id;
  if (!userId) return next(new ErrorHandler("User Not Found!", 404));

  const User = await UserModel.findByIdAndUpdate(userId, req.body, {
    new: true,
  });

  if (!User) return next(new ErrorHandler("Error updating Account", 404));

  res.status(200).json({
    success: true,
    User,
  });
});

export const getUser = asyncHandler(async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    res.send("User not found");
    return;
  }

  const User = await UserModel.findById(userId);

  if (!User) {
    res.send("Error getting an Account");
    return;
  }

  res.status(200).json({
    success: true,
    User,
  });
});

export const getAllUsersCount = asyncHandler(async (req, res) => {
  const getAllUsersCount = await UserModel.find({}).countDocuments();

  const nationalCustomers = await UserModel.find({
    country: "Pakistan",
  }).countDocuments();

  const internationalCustomers = await UserModel.find({
    country: { $exists: true, $nin: ["Pakistan", null, "", "Not Added"] },
  }).countDocuments();

  if (!getAllUsersCount) {
    res.send("Error getting an Account");
    return;
  }

  res.status(200).json({
    success: true,
    getAllUsersCount,
    nationalCustomers,
    internationalCustomers,
  });
});

export const getAllUsers = asyncHandler(async (req, res) => {
  const allUsers = await UserModel.find({});

  if (!allUsers) {
    res.send("Error getting an Account");
    return;
  }

  res.status(200).json({
    success: true,
    allUsers,
  });
});

export const logoutUser = asyncHandler(async (req, res, next) => {
  const token = req.cookies.refreshToken;
  if (token) await store.revoke(hashToken(token));

  res.clearCookie("refreshToken", clearCookieOpts);
  res.json({
    success: true,
    message: "Logged out",
  });
});

export const signupUserGoogle = asyncHandler(async (req, res, next) => {
  const { code } = req.query;

  const { tokens } = await oauth2client.getToken(code);
  oauth2client.setCredentials(tokens);

  const oauth2 = google.oauth2("v2");
  const { data: profile } = await oauth2.userinfo.get({
    access_token: tokens.access_token,
  });

  const { email, name } = profile;

  let User = await UserModel.findOne({ email });
  if (!User) {
    User = await UserModel.create({
      userName: name,
      email,
      login_with: "Google",
    });
  }

  const accessToken = await issueTokens(res, User);

  res.status(200).json({
    success: true,
    User,
    accessToken,
  });
});

export const signupUserFacebook = asyncHandler(async (req, res, next) => {
  const { accessToken } = req.body;

  const response = await axios.get(`https://graph.facebook.com/me`, {
    params: {
      access_token: accessToken,
      fields: "name,email",
    },
  });

  const { name, email } = response.data;

  if (!email) {
    return next(
      new ErrorHandler("Email is required to sign in with Facebook.", 400),
    );
  }

  let User = await UserModel.findOne({ email });
  if (!User) {
    User = await UserModel.create({
      userName: name,
      email,
      login_with: "Facebook",
    });
  }

  const accessToken_local = await issueTokens(res, User);

  res.status(200).json({
    success: true,
    User,
    accessToken: accessToken_local,
  });
});

//cart , favorite & orders

export const addToCart = asyncHandler(async (req, res, next) => {
  const userId = req.user?.id;
  const { id } = req.body;

  const productId = id;

  if (!userId) return next(new ErrorHandler("Login required!", 401));
  if (!productId) return next(new ErrorHandler("Id error!", 400));

  let user = await UserModel.findById(userId);
  if (!user) return next(new ErrorHandler("User not Found!", 404));

  const product = await ProductModel.findById(productId);
  if (!product) return next(new ErrorHandler("Product not Found!", 404));

  user = await UserModel.findByIdAndUpdate(
    userId,
    { $push: { cart: productId } },
    { new: true },
  );
  if (!user) return next(new ErrorHandler("Failed to update cart!", 500));

  res.status(201).json({
    success: true,
    response: {
      cart: user.cart,
      cartLength: user.cart.length,
    },
  });
});

export const deleteCart = asyncHandler(async (req, res, next) => {
  const { userId, productId } = req.query;

  if (!userId) return next(new ErrorHandler("Login required!", 401));
  if (!productId) return next(new ErrorHandler("Id error!", 400));

  let user = await UserModel.findById(userId);
  if (!user) return next(new ErrorHandler("User not Found!", 404));

  const product = await UserModel.findByIdAndUpdate(
    userId,
    {
      $pull: { cart: productId },
    },
    { new: true },
  );
  if (!product) return next(new ErrorHandler("Failed to update product!", 500));

  res.status(201).json({
    success: true,
    response: {
      cart: user.cart,
    },
  });
});

export const getCart = asyncHandler(async (req, res, next) => {
  const userId = req.user?.id;

  if (!userId) return next(new ErrorHandler("Id error!", 401));

  let user = await UserModel.findById(userId);
  if (!user) return next(new ErrorHandler("User not Found!", 404));

  res.status(201).json({
    success: true,
    response: {
      cart: user.cart,
    },
  });
});
