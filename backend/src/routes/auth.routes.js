const express = require("express")
const {userRegisterController, userLoginController, userLogoutController, getMeController, searchUsersController} = require("../controllers/auth.controller")
const { authMiddleware } = require("../middleware/auth.middleware")

const router = express.Router()

// route : /api/auth
router.post("/register", userRegisterController)
router.post("/login", userLoginController)
router.post("/logout", userLogoutController)
router.get('/get-me', authMiddleware, getMeController)
router.get('/search-users', authMiddleware, searchUsersController)

module.exports = router