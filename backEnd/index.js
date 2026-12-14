// imports
import express from "express";
import dotenv from "dotenv";
import { connectDB } from "./connection/db.connection.js";
import UserRoutes from "./routers/user.routes.js";
import ProductRoutes from "./routers/product.route.js";
import BlogRoutes from "./routers/blog.routes.js";
import InquiryRoutes from "./routers/inquiry.routes.js";
import PaymentRoute from "./routers/payment.route.js";
import NewsletterRoute from "./routers/newsletter.route.js";
import OrdersRoute from "./routers/order.route.js";
import RefreshRoute from "./routers/refresh.route.js";
import cors from "cors";
import { errorMiddleWare } from "./middlewares/error.middleware.js";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { sanitizeObject } from "./middlewares/sanitizeHelper.js";

// pre reqs
dotenv.config();

// declarations
const app = express();
app.set("trust proxy", 1);

const PORT = process.env.PORT || 8000;

// db connection middleware (Vercel cold start safe)
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

// middlewares
app.use(
  helmet({
    crossOriginResourcePolicy: false,
  }),
);
app.use(
  cors({
    origin: process.env.FRONTEND_URI,
    credentials: true,
  }),
);
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => {
  if (req.body) sanitizeObject(req.body);
  if (req.params) sanitizeObject(req.params);
  if (req.query) sanitizeObject(req.query);
  next();
});
app.use(cookieParser());
// app.use("/api/v1/uploads", express.static("uploads"));

// routes
app.use("/api/v1/health", (req, res) => res.json("ok"));
app.use("/api/v1/user", UserRoutes);
app.use("/api/v1/product", ProductRoutes);
app.use("/api/v1/blog", BlogRoutes);
app.use("/api/v1/inquiry", InquiryRoutes);
app.use("/api/v1/newsletter", NewsletterRoute);
app.use("/api/v1/stripe", PaymentRoute);
app.use("/api/v1/orders", OrdersRoute);
app.use("/api/v1/token", RefreshRoute);

//error middleware
app.use(errorMiddleWare);

// listen
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    console.log(`listening on http://localhost:${PORT}`);
  });
}

// for vercel
export default app;
