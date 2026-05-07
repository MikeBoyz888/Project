const express = require("express");
const router = express.Router();
const {
  getSettings,
  updateSettings,
  toggleFeature,
  getPublicSettings,
  uploadLogo,
  uploadOgImage,
} = require("../controller/settings");
const { verifyToken, isAdmin } = require("../middleware/auth");

// Public routes (không cần auth)
router.get("/public", getPublicSettings);

// Protected routes (cần auth + admin)
router.get("/", verifyToken, isAdmin, getSettings);
router.put("/", verifyToken, isAdmin, updateSettings);
router.post("/toggle-feature", verifyToken, isAdmin, toggleFeature);
router.post("/upload-logo", verifyToken, isAdmin, uploadLogo);
router.post("/upload-og-image", verifyToken, isAdmin, uploadOgImage);

module.exports = router;