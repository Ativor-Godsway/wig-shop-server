import express from "express";
import { protect } from "../middleware/auth.js";
import {
  addProduct,
  deleteProduct,
  getProduct,
  getProducts,
  updateProduct,
} from "../controllers/product.controller.js";
import { upload } from "../middleware/upload.js";

const ProductRouter = express.Router();

ProductRouter.route("/")
  .get(getProducts)
  .post(
    protect,
    upload.fields([
      { name: "image1", maxCount: 1 },
      { name: "image2", maxCount: 1 },
      { name: "image3", maxCount: 1 },
    ]),
    addProduct
  );
ProductRouter.route("/:id")
  .get(getProduct)
  .put(
    protect,
    upload.fields([
      { name: "image1", maxCount: 1 },
      { name: "image2", maxCount: 1 },
      { name: "image3", maxCount: 1 },
    ]),
    updateProduct
  )
  .delete(protect, deleteProduct);

export default ProductRouter;
