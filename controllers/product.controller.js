import { v2 as cloudinary } from "cloudinary";
import asyncHandler from "express-async-handler";
import Product from "../models/product.model.js";

// @desc   Get all products
// @route  GET /api/products
// @access Public
export const getProducts = asyncHandler(async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.status(200).json(products);
});

// @desc   Get all product
// @route  GET /api/products/:id
// @access Public
export const getProduct = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const product = await Product.findById(id);
  res.status(200).json(product);
});

// @desc   Add a new product
// @route  POST /api/products
// @access Private (Admin)
export const addProduct = asyncHandler(async (req, res) => {
  const requiredFields = ["price", "category"];
  const missingFields = requiredFields.filter(
    (field) => req.body[field] == null
  );

  // Ensure at least one main image is uploaded
  if (!req.files?.image1) {
    missingFields.push("image1");
  }

  if (missingFields.length > 0) {
    res.status(400);
    throw new Error(`Missing required fields: ${missingFields.join(", ")}`);
  }

  // Build image objects
  const images = {};

  if (req.files?.image1) {
    images.image1 = {
      url: req.files.image1[0].path,
      public_id: req.files.image1[0].filename || req.files.image1[0].public_id,
    };
  }

  if (req.files?.image2) {
    images.image2 = {
      url: req.files.image2[0].path,
      public_id: req.files.image2[0].filename || req.files.image2[0].public_id,
    };
  }

  if (req.files?.image3) {
    images.image3 = {
      url: req.files.image3[0].path,
      public_id: req.files.image3[0].filename || req.files.image3[0].public_id,
    };
  }

  // Save product
  const product = await Product.create({
    ...req.body,
    images, // saves all three images in an `images` object
  });

  res.status(201).json(product);
});

// @desc   Update a product
// @route  PUT /api/products/:id
// @access Private (Admin)
export const updateProduct = asyncHandler(async (req, res) => {
  const id = req.params.id;

  const product = await Product.findById(id);
  if (!product) {
    res.status(404);
    throw new Error("Product Not Found");
  }

  let imageUrl = product.image;
  if (req.file) {
    //  delete old image from Cloudinary
    try {
      if (product.image?.public_id) {
        await cloudinary.uploader.destroy(product.image.public_id);
      }
    } catch (error) {
      console.error("Error deleting Cloudinary image:", error.message);
    }

    // upload new image
    imageUrl = {
      url: req.file.path,
      public_id: req.file.filename,
    };
  }

  const updatedItem = await Product.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json(updatedItem);
});

// @desc   Delete a product
// @route  DELETE /api/products/:id
// @access Private (Admin)
export const deleteProduct = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const product = await Product.findById(id);

  if (!product) {
    res.status(404);
    throw new Error("Product Not Found");
  }

  // 1. Delete image from Cloudinary (if it exists)
  try {
    if (product.image?.public_id) {
      await cloudinary.uploader.destroy(product.image.public_id);
    }
  } catch (error) {
    console.error("Error deleting Cloudinary image:", error.message);
  }

  // 2. Delete product from MongoDB
  await product.deleteOne();

  res.status(200).json({ message: "Product deleted successfully", id });
});
