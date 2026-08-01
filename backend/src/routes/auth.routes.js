const express = require("express")
const {userRegisterController, userLoginController, userLogoutController, getMeController} = require("../controllers/auth.controller")
const { authMiddleware } = require("../middleware/auth.middleware")

const router = express.Router()

// route : /api/auth
router.post("/register", userRegisterController)
router.post("/login", userLoginController)
router.post("/logout", userLogoutController)
router.get('/get-me', authMiddleware, getMeController)

module.exports = router