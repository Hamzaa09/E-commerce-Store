import mongoose, { Schema } from "mongoose";

const userSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      default: "user",
    },
    email: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
    },
    country: {
      type: String,
      default: "Not Added",
    },
    number: {
      type: String,
      default: "Not Added",
    },
    address: {
      type: String,
      default: "Not Added",
    },
    login_with: {
      type: "String",
      default: "local",
    },
    orders: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "OrderModel",
      },
    ],
    cart: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "ProductModel",
        required: true,
      },
    ],
  },
  { timestamps: true },
);

export const UserModel = mongoose.model("UserModel", userSchema);
