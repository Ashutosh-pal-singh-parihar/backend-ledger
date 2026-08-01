const express = require("express")
const {authMiddleware} = require("../middleware/auth.middleware")
const {createAccountController , getUserAccountsController, getUserAccountBalanceController, getUserAccountTransactionsController} = require("../controllers/account.controller")

const router = express.Router()

// route : /api/accounts
router.post("/", authMiddleware, createAccountController)
router.get("/", authMiddleware, getUserAccountsController)
router.get("/balance/:accountId", authMiddleware, getUserAccountBalanceController)
router.get('/transactions/:accountId', authMiddleware, getUserAccountTransactionsController)

module.exports = router