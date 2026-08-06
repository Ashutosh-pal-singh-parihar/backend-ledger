const Account = require("../models/account.model")
const Transaction = require('../models/transaction.model')
const mongoose = require("mongoose")
const User = require('../models/user.model')
const Ledger = require('../models/ledger.model')


// Controller to create a new account for the authenticated user.
const createAccountController = async (req, res) => {
    const user = req.user;

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const [account] = await Account.create([{ user: user._id }], { session });

        const systemUserDoc = await User.findOne({ systemUser: true }).session(session);
        if (!systemUserDoc) {
            throw new Error("System user not found — run seed script first");
        }

        const systemAccount = await Account.findOne({ user: systemUserDoc._id }).session(session);
        if (!systemAccount) {
            throw new Error("System account not found — run seed script first");
        }

        const [transaction] = await Transaction.create([{
            fromAccount: systemAccount._id,
            toAccount: account._id,
            amount: 1000,
            status: "COMPLETED",
            idempotencyKey: `initial-credit-${account._id}`,
            currency: "INR",
        }], { session });

        await Ledger.create([
        { account: systemAccount._id, transaction: transaction._id, type: "DEBIT", amount: 1000 },
        { account: account._id, transaction: transaction._id, type: "CREDIT", amount: 1000 },
        ], { session, ordered: true });

        await session.commitTransaction();

        res.status(201).json({
            account,
            message: "account created successfully",
            status: "success"
        });
    } catch (err) {
        await session.abortTransaction();
        throw err;
    } finally {
        session.endSession();
    }
};

// Controller to fetch all accounts associated with the authenticated user.
const getUserAccountsController = async (req, res) =>{
    const accounts = await Account.find({user : req.user._id})

    return res.status(200).json({
        accounts,
        message : "accounts fetched successfully",
        status : "success"
    })
}

// Controller to fetch all accounts associated with a specific user (for transfer recipient search).
const getAccountsByUserIdController = async (req, res) =>{
    const { userId } = req.params;
    const accounts = await Account.find({ user : userId }).select('_id');

    return res.status(200).json({
        accounts,
        message : "User's accounts fetched successfully",
        status : "success"
    })
}

// Controller to fetch the balance of a specific account for the authenticated user.
const getUserAccountBalanceController = async (req, res) =>{
    const {accountId} = req.params
    const account = await Account.findOne({_id : accountId, user : req.user._id}) 

    if(!account){
        return res.status(404).json({
            message : "account not found",
            status : "error"
        })
    }

    const balance = await account.getBalance()

    return res.status(200).json({
        accountId : account._id,
        balance,
        message : "account balance fetched successfully",
        status : "success"
    })
}

const getUserAccountTransactionsController = async (req, res)=>{
    const {accountId} = req.params
    const account = await Account.findOne({_id : accountId, user : req.user._id})

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.max(parseInt(req.query.limit) || 10, 1);
    const skip = (page - 1) * limit;

    if(!account){
        return res.status(404).json({
            message : "account not found",
            status : "error"
        })
    }

    const totalTransactions = await Transaction.countDocuments({
        $or: [{ fromAccount: account._id }, { toAccount: account._id }]
    });


    const transactions = await Transaction.find({
        $or: [{ fromAccount: account._id }, { toAccount: account._id }]
    })
    .populate({ path: "fromAccount", populate: { path: "user", select: "name" } })
    .populate({ path: "toAccount", populate: { path: "user", select: "name" } })
    .sort({ createdAt : -1 })
    .skip(skip)
    .limit(limit)

    return res.status(200).json({
        transactions,
        pagination : {
            page,
            limit,
            totalTransactions,
            totalPages : Math.ceil(totalTransactions / limit),
            hasNextPage: page * limit < totalTransactions,
            hasPrevPage: page > 1,
            currentPage: page,
        },
        message : "transactions fetched successfully",
        status : "success"
    })
}


module.exports = {
    createAccountController,
    getUserAccountsController,
    getUserAccountBalanceController,
    getUserAccountTransactionsController,
    getAccountsByUserIdController
}