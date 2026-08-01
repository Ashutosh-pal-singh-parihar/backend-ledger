const Transaction = require("../models/transaction.model")
const Ledger = require("../models/ledger.model")
const Account = require("../models/account.model")
const mongoose = require("mongoose")

/** 
 *- create a new transaction
 * the 10 step transfer flow 
 * 1. validate request
 * 2. validate idempotency key
 * 3. check account status
 * 4. derive sender balance from ledger
 * 5. create transaction with pending status
 * 6. create debit ledger entry
 * 7. create credit ledger entry
 * 8. update transaction status to completed
 * 9. commit mongoDB session
 * 10. return response
*/
const createTransactionController = async (req, res) => {

    /**
     * 1. validate request
     */
    const { fromAccount, toAccount, amount, idempotencyKey, currency } = req.body

    if (!fromAccount || !toAccount || !amount || !idempotencyKey || !currency) {
        return res.status(400).json({
            message: "All fields are required",
            status: "failed"
        })
    }

    const fromUserAccount = await Account.findOne({
        _id: fromAccount,
    })

    const toUserAccount = await Account.findOne({
        _id: toAccount,
    })

    if (!fromUserAccount || !toUserAccount) {
        return res.status(400).json({
            message: "Invalid account details",
            status: "failed"
        })
    }

    /** 
     * 2. validate idempotency key
     */
    const isTransactionAlreadyExists = await Transaction.findOne({
        idempotencyKey: idempotencyKey
    })

    if (isTransactionAlreadyExists) {
        if (isTransactionAlreadyExists.status === "COMPLETED") {
            return res.status(200).json({
                message: "Transaction already completed",
                status: "success",
                transaction: isTransactionAlreadyExists
            })
        }

        if (isTransactionAlreadyExists.status === "PENDING") {
            return res.status(200).json({
                message: "Transaction is pending",
            })
        }

        if (isTransactionAlreadyExists.status === "FAILED") {
            return res.status(500).json({
                message: "Transaction failed",
                status: "failed",
            })
        }

        if (isTransactionAlreadyExists.status === "REVERSED") {
            return res.status(500).json({
                message: "Transaction reversed",
                status: "failed",
            })
        }
    }

    /**
     * 3. check account status
     */
    if (fromUserAccount.status !== "ACTIVE" || toUserAccount.status !== "ACTIVE") {
        return res.status(400).json({
            message: "Both accounts must be active",
            status: "failed"
        })
    }

    /**
     * 4. derive sender balance from ledger
     */
    const balance = await fromUserAccount.getBalance()

    if (balance < amount) {
        return res.status(400).json({
            message: `Insufficient balance, current balance is ${balance} and transfer amount is ${amount}`,
            status: "failed"
        })
    }

    let transaction;
    try {
        /**
         * 5. create transaction with pending status
         */
        const session = await mongoose.startSession()
        session.startTransaction()

        transaction = (await Transaction.create([{
            fromAccount,
            toAccount,
            amount,
            idempotencyKey,
            currency,
            status: "PENDING"
        }], { session }))[0]

        const debitLedgerEntry = await Ledger.create([{
            account: fromAccount,
            amount: amount,
            transaction: transaction._id,
            type: "DEBIT"
        }], { session })

        await (() => {
            return new Promise((resolve) => setTimeout(resolve, 15 * 1000))
        })()

        const creditLedgerEntry = await Ledger.create([{
            account: toAccount,
            amount: amount,
            transaction: transaction._id,
            type: "CREDIT"
        }], { session })

        await Transaction.findByIdAndUpdate(
            { _id: transaction._id },
            { status: "COMPLETED" },
            { session }
        )

        await session.commitTransaction()
        session.endSession()
    } catch (error) {
        return res.status(400).json({
            message: "Transaction is pending due to some error",
        })
    }

    return res.status(200).json({
        message: "Transaction completed successfully",
        status: "success",
        transaction: transaction
    })
}

// Controller to create an initial funds transaction to add funds to a user's account from the system account.
const createIntialFundsTransactionController = async (req, res) => {
    const { toAccount, amount, idempotencyKey, currency } = req.body

    if (!toAccount || !amount || !idempotencyKey || !currency) {
        return res.status(400).json({
            message: "All fields are required",
            status: "failed"
        })
    }

    const toUserAccount = await Account.findOne({
        _id: toAccount,
    })

    if (!toUserAccount) {
        return res.status(400).json({
            message: "Invalid account details",
            status: "failed"
        })
    }

    const fromUserAccount = await Account.findOne({
        user: req.user._id
    })

    if (!fromUserAccount) {
        return res.status(400).json({
            message: "System user account not found",
            status: "failed"
        })
    }

    const session = await mongoose.startSession()
    session.startTransaction()

    const transaction = new Transaction({
        fromAccount: fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        currency,
        status: "PENDING"
    })

    const debitLedgerEntry = await Ledger.create([{
        account: fromUserAccount._id,
        amount: amount,
        transaction: transaction._id,
        type: "DEBIT"
    }], { session })

    const creditLedgerEntry = await Ledger.create([{
        account: toAccount,
        amount: amount,
        transaction: transaction._id,
        type: "CREDIT"
    }], { session })

    transaction.status = "COMPLETED"
    await transaction.save({ session })

    await session.commitTransaction()
    session.endSession()

    return res.status(201).json({
        message: "Initial funds added successfully",
        status: "success",
        transaction: transaction
    })

}

module.exports = {
    createTransactionController,
    createIntialFundsTransactionController
}