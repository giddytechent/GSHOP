import express, { Router } from "express";
import { createDiscountCodes, createProduct, deleteDiscountCode, deleteProduct, deleteProductImage, getAllProductDetails, getAllProducts, getCategories, getDiscountCodes, getShopProducts, restoreProduct, searchProducts, uploadeProductImage } from "../controllers/productController.js";
import { isAuthenticated, isSeller } from "middleware";

const router: Router = express.Router();

router.get("/get-categories", getCategories)
router.get("/search-products", searchProducts)

router.post("/create-discount-code", isAuthenticated, isSeller, createDiscountCodes)
router.get("/get-discount-codes", isAuthenticated, isSeller, getDiscountCodes)
router.delete("/delete-discount-code/:id", isAuthenticated, isSeller, deleteDiscountCode)

router.post("/upload-product-image", isAuthenticated, isSeller, uploadeProductImage)
router.delete("/delete-product-image", isAuthenticated, isSeller, deleteProductImage)
router.post("/create-product", isAuthenticated, isSeller, createProduct)
router.get("/get-shop-products", isAuthenticated, isSeller, getShopProducts)

router.delete("/delete-product/:productId", isAuthenticated, isSeller, deleteProduct)
router.put("/restore-product/:productId", isAuthenticated, isSeller, restoreProduct)

router.get("/get-all-products", getAllProducts)
router.get("/get-product/:slug", getAllProductDetails)

export default router;
    