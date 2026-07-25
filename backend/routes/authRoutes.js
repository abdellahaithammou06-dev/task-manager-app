const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const authMiddleware = require("../middlewares/authMiddleware");
const rateLimit = require("../middlewares/rateLimitMiddleware");

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 25 });

router.post("/register", authLimiter, authController.register);
router.post("/login", authLimiter, authController.login);
router.get("/me", authMiddleware, authController.me);
router.put("/me", authMiddleware, authController.updateProfile);

module.exports = router;
