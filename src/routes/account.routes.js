const express = require("express")
const {authMiddleware} = require("../middleware/auth.middleware")
const {createAccountController , getUserAccountsController, getUserAccountBalanceController} = require("../controllers/account.controller")

const router = express.Router()

// route : /api/accounts
router.post("/", authMiddleware, createAccountController)
router.get("/", authMiddleware, getUserAccountsController)
router.get("/balance/:accountId", authMiddleware, getUserAccountBalanceController)

module.exports = router