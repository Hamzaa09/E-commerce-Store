import { BlogModel } from "../models/blogs.model.js";
import { asyncHandler } from "../utilities/asyncHandler.utility.js";
import { uploadToCloudinary } from "../utilities/cloudinary.utility.js";
import ErrorHandler from "../utilities/customError.utility.js";
import redis from "../connection/redis.connection.js";

export const createBlog = asyncHandler(async (req, res, next) => {
  const { blogTitle, blogContent } = req.body;

  let existingBlog = await BlogModel.findOne({ blogTitle });
  if (existingBlog) {
    return next(new ErrorHandler("Blog already exists!", 409));
  }

  const data = { blogTitle, blogContent };

  if (req.file && req.file.buffer) {
    const uploadResult = await uploadToCloudinary(req.file.buffer);
    if (uploadResult && uploadResult.secure_url) {
      data.blogImage = uploadResult.secure_url;
    }
  }

  const blog = await BlogModel.create(data);

  try {
    await redis.del("blogs:all");
  } catch (err) {
    console.error("Cache invalidate error: ", err.message);
  }
  
  res.status(201).json({
    success: true,
    message: "Blog created successfully",
    response: { blog },
  });
});

export const updateBlog = asyncHandler(async (req, res, next) => {
  const { _id, blogTitle, blogContent } = req.body;

  const data = { blogTitle, blogContent };

  if (req.file && req.file.buffer) {
    const uploadResult = await uploadToCloudinary(req.file.buffer);
    if (uploadResult && uploadResult.secure_url) {
      data.blogImage = uploadResult.secure_url;
    }
  }

  const blog = await BlogModel.findByIdAndUpdate(
    _id,
    data,
    { new: true },
    { new: true },
  );

  if (!blog) {
    return next(new ErrorHandler("Blog not found or database error!", 400));
  }

  try {
    await redis.del("blogs:all");
  } catch (err) {
    console.error("Cache invalidate error: ", err.message);
  }
  
  res.status(200).json({
    success: true,
    message: "Blog updated successfully",
    response: { blog },
  });
});

export const getBlogs = asyncHandler(async (req, res, next) => {
  const cached = await redis.get("blogs:all");
  if (cached) {
    const data = JSON.parse(cached);
    return res.status(200).json({
      success: true,
      response: {
        allblogs: data.allblogs,
        total: data.total,
      },
    });
  }
  const allblogs = await BlogModel.find({});
  const total = await BlogModel.find({}).countDocuments();

  if (!allblogs) return next(new ErrorHandler("No blogs!", 404));

  await redis.set("blogs:all", JSON.stringify({ allblogs, total }), "EX", 1800);

  res.status(200).json({
    success: true,
    response: {
      allblogs,
      total,
    },
  });
});

export const getsingleblog = asyncHandler(async (req, res, next) => {
  const { _id } = req.query;

  const blog = await BlogModel.findById({ _id });

  if (!blog) return next(new ErrorHandler("Blog not Found!", 404));

  res.status(200).json({
    success: true,
    response: {
      blog,
    },
  });
});

export const deleteBlog = asyncHandler(async (req, res, next) => {
  const { _id } = req.query;

  const blog = await BlogModel.findByIdAndDelete(_id);

  if (!blog) return next(new ErrorHandler("Blog not Found!", 404));

  try {
    await redis.del("blogs:all");
  } catch (err) {
    console.error("Cache invalidate error: ", err.message);
  }
  
  res.status(200).json({
    success: true,
    response: {
      message: "Blog Deleted!",
    },
  });
});
