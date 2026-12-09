import jwt, { decode } from "jsonwebtoken";
import { asyncHandler } from "../utilities/asyncHandler.utility.js";
import ErrorHandler from "../utilities/customError.utility.js";

// export const authCheckMiddleware = asyncHandler(async (req, res, next) => {
//   const { token } = req.cookies;

//   if (!token) return;
//   const tokenData = await jwt.verify(token, process.env.JWT_TOKEN_SECRET);

//   req.user = tokenData;
//   next();
// });

export const authCheckMiddleware = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new ErrorHandler("Unauthorized: Token missing", 401));
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    req.user = decoded;

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError")
      return next(new ErrorHandler("Access token expired", 401));
    return next(new ErrorHandler("Invalid access token", 401));
  }
});
