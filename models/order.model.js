import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    //Learn how to create a user(firebase)
    name: {
      type: String,
      ref: "User",
      required: [true, "Order must belong to a user"],
    },
    email: {
      type: String,
    },
    products: [
      {
        id: {
          type: String, // or mongoose.Schema.Types.ObjectId if referencing another collection
        },
        image: {
          type: String, // store the image URL
        },
        quantity: {
          type: Number,

          min: [1, "Quantity cannot be less than 1"],
        },
        size: {
          type: String, // e.g., "L", "XL", "M"
        },
        price: {
          type: Number, // price per item

          min: [0, "Price cannot be negative"],
        },
      },
    ],

    totalPrice: {
      type: Number,
      required: [true, "Order must have a total price"],
    },
    status: {
      type: String,
      default: "pending",
    },
    deliveryMethod: {
      type: String,
    },
    contact: { type: String, required: true },
    location: { type: String },
    country: { type: String },
    // ✅ New fields
    status: {
      type: String,
      enum: ["pending", "paid", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    isPaid: {
      type: Boolean,
      default: false,
    },
    paidAt: Date,
    reference: String, // Paystack transaction reference
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;
