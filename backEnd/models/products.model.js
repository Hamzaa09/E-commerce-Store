import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    productName: { type: String },
    productCategory: { type: String },
    productPrice: { type: Number },
    productBrand: { type: String },
    productDescription: { type: String },
    productDiscount: { type: Number },
    productStock: { type: Number, required: true, min: 0, default: 0 },
    productRating: { type: [Number], default: [] },
    productImages: { type: [] },
  },
  { timestamps: true },
);

export const ProductModel = mongoose.model("ProductModel", productSchema);
