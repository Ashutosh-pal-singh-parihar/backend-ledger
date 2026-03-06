const Account = require("../models/account.model") 

// Controller to create a new account for the authenticated user.
const createAccountController = async (req, res) =>{
    const user = req.user

    const account = await Account.create({
        user : user._id
    })

    res.status(201).json({
        account,
        message : "account created successfully",
        status : "success"
    })
}

// Controller to fetch all accounts associated with the authenticated user.
const getUserAccountsController = async (req, res) =>{
    const accounts = await Account.find({user : req.user._id})

    return res.status(200).json({
        accounts,
        message : "accounts fetched successfully",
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

    const balance = account.getBalance()

    return res.status(200).json({
        accountId : account._id,
        balance,
        message : "account balance fetched successfully",
        status : "success"
    })
}

module.exports = {
    createAccountController,
    getUserAccountsController,
    getUserAccountBalanceController
}