import { asyncHandler } from "../utilities/asyncHandler.utility.js";
import { UserModel } from "../models/users.model.js";
import { OrderModel } from "../models/orders.model.js";
import { ProductModel } from "../models/products.model.js";
import mongoose from "mongoose";
import ErrorHandler from "../utilities/customError.utility.js";

export const emptyCart = asyncHandler(async (req, res, next) => {
  const { id: _id } = req.user;

  const user = await UserModel.findByIdAndUpdate(
    _id,
    { $set: { cart: [] } },
    { new: true },
  );

  res.status(200).json({
    success: true,
    response: { user },
  });
});

export const addOrder = asyncHandler(async (req, res, next) => {
  const { id: _id } = req.user;
  const { products } = req.body;

  if (!Array.isArray(products) || products.length === 0)
    return next(new ErrorHandler("No products in order", 400));

  for (const item of products) {
    if (!item.product || !Number.isInteger(item.quantity) || item.quantity < 1)
      return next(new ErrorHandler("Invalid product or quantity", 400));
  }

  const session = await mongoose.startSession();
  let user;

  try {
    await session.withTransaction(async () => {
      let total = 0;

      // 1. Stock kam karo + total server pe nikalo
      for (const item of products) {
        const updated = await ProductModel.findOneAndUpdate(
          { _id: item.product, productStock: { $gte: item.quantity } },
          { $inc: { productStock: -item.quantity } },
          { session, new: true },
        );
        if (!updated)
          throw new ErrorHandler("Insufficient stock for a product", 400);

        const discount = updated.productDiscount || 0;
        const unitPrice = updated.productPrice * (1 - discount / 100);
        total += unitPrice * item.quantity;
      }

      // 2. Order banao
      const [newOrder] = await OrderModel.create(
        [{ user: _id, products, totalPrice: Math.round(total * 100) / 100 }],
        { session },
      );

      // 3. User me order push, cart khali
      user = await UserModel.findByIdAndUpdate(
        _id,
        { $push: { orders: newOrder._id }, $set: { cart: [] } },
        { new: true, session },
      );
      if (!user) throw new ErrorHandler("User not found", 404);
    });
  } finally {
    await session.endSession();
  }

  await user.populate("orders");

  res.status(201).json({ success: true, response: { user } });
});

export const getAllOrders = asyncHandler(async (req, res, next) => {
  const { id: _id } = req.user;

  const orders = await OrderModel.find({ user: _id })
    .populate("products.product")
    .sort({ createdAt: -1 });

  const ordersData = orders.flatMap((order) =>
    order.products.map((item) => ({
      _id: item._id,
      orderId: order._id,
      product: item.product?._id,
      quantity: item.quantity,
      status: order.status,
      createdAt: order.createdAt,
    })),
  );

  const orderedProducts = orders.flatMap((order) =>
    order.products.map((item) => item.product).filter(Boolean),
  );

  res.status(200).json({
    success: true,
    response: {
      ordersData,
      orderedProducts,
    },
  });
});

export const getAllOrdersCount = asyncHandler(async (req, res, next) => {
  const count = await OrderModel.countDocuments();

  res.status(200).json({
    success: true,
    response: {
      orderedProductsCount: count,
    },
  });
});

export const getAllOrdersAdmin = asyncHandler(async (req, res, next) => {
  const orders = await OrderModel.find({})
    .populate("user", "userName email country number address")
    .populate("products.product")
    .sort({ createdAt: -1 });

  const userOrdersMap = new Map();
  const productMap = new Map();

  for (const order of orders) {
    // Skip if user was deleted from DB
    if (!order.user) continue;

    const userId = order.user._id.toString();

    if (!userOrdersMap.has(userId)) {
      userOrdersMap.set(userId, {
        _id: order.user._id,
        userName: order.user.userName,
        email: order.user.email,
        country: order.user.country,
        number: order.user.number,
        address: order.user.address,
        orders: [],
      });
    }

    const userEntry = userOrdersMap.get(userId);

    for (const item of order.products) {
      if (!item.product) continue;

      userEntry.orders.push({
        _id: item._id,
        orderId: order._id,
        product: item.product._id,
        quantity: item.quantity,
        status: order.status,
        createdAt: order.createdAt,
      });

      // Deduplicate products for orderedProducts
      productMap.set(item.product._id.toString(), item.product);
    }
  }

  res.status(200).json({
    success: true,
    response: {
      ordersData: Array.from(userOrdersMap.values()),
      orderedProducts: Array.from(productMap.values()),
    },
  });
});
