
import express from "express";

import {
  createReport,
  getAllReports,
  hideReportedIdea,
  restoreReportedIdea,
   dismissReport,
} from "../controllers/reportController.js";

import {
  verifyToken,
  verifyAdmin,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// User route
router.post("/", verifyToken, createReport);

// Admin routes
router.get("/", verifyToken, verifyAdmin, getAllReports);
router.put("/:id/hide", verifyToken, verifyAdmin, hideReportedIdea);
router.put("/:id/restore", verifyToken, verifyAdmin, restoreReportedIdea);
router.put("/:id/dismiss", verifyToken, verifyAdmin, dismissReport);
export default router;
