const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  register,
  registerShopOwner,
  login,
  logoutUser,
  googleLogin
} = require("../controllers/authController");

router.post("/register", register);
router.post("/register-shop-owner", registerShopOwner);
router.post("/login", login);
router.post("/google", googleLogin);
router.post("/logout", authMiddleware, logoutUser);

module.exports = router;
