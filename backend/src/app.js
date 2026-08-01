const express = require("express")
const cookieParser = require("cookie-parser")

// Importing routes
const authRouter = require("./routes/auth.routes")
const accountRouter = require("./routes/account.routes")
const transactionRouter = require("./routes/transaction.routes")
const corsMiddleware = require("./config/cors.config")

// Initialize Express app
const app = express()

// Middleware
app.use(corsMiddleware)
app.use(express.json())
app.use(cookieParser())

// Routes
app.use("/api/auth", authRouter)
app.use("/api/accounts", accountRouter)
app.use("/api/transactions", transactionRouter)

module.exports = app;