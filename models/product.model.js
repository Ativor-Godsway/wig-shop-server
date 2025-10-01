import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
    },
    description: {
      type: String,
    },
    length: {
      type: String,
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
    },
    category: {
      type: String,
      required: [true, "Product category is required"],
    },
    images: {
      image1: {
        url: String,
        public_id: String,
      },
      image2: {
        url: String,
        public_id: String,
      },
      image3: {
        url: String,
        public_id: String,
      },
    },
  },
  { timestamps: true } // ✅ adds createdAt & updatedAt
);

const Product = mongoose.model("Product", productSchema);

export default Product;
