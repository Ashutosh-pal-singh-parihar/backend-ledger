const express = require("express")
const { authMiddleware, authSystemUserMiddleware } = require("../middleware/auth.middleware")
const { createTransactionController, createIntialFundsTransactionController } = require("../controllers/transaction.controller")

const router = express.Router()

// route : /api/transactions
router.post("/", authMiddleware, createTransactionController)
router.post("/system/initial-funds", authSystemUserMiddleware, createIntialFundsTransactionController)

module.exports = router