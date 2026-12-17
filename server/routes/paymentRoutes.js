
import { Router } from "express";
import { protect, authorize } from "../middleware/auth.js";
import {
  createOrder,
  verifyPayment,
} from "../controllers/paymentController.js";

const router = Router();

router.post("/create-order", protect, authorize("student"), createOrder);
router.post("/verify", protect, authorize("student"), verifyPayment);

export default router;
