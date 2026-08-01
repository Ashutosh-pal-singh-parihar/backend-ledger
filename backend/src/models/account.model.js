const mongoose = require("mongoose")
const Ledger = require("./ledger.model")

const accountSchema = new mongoose.Schema({
    user : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "User",
        required : [true,"User is required"],
    },
    status : {
        type : String,
        required : [true,"Status is required"],
        enum : ["ACTIVE","FROZEN","CLOSED"],
        default : "ACTIVE",
    },
    currency : {
        type : String,
        required : [true,"Currency is required"],
        enum : ["INR","USD","EUR"],
        default : "INR"
    }
},{timestamps : true})

// compound index to optimize queries that filter by user and status
accountSchema.index({user : 1},{status : 1}) 

// method to calculate the balance of the account by aggregating the transactions in the ledger
accountSchema.methods.getBalance = async function(){ 
    const balanceData = await Ledger.aggregate([
        {$match : {account : this._id}},
        {$group : {
            _id : null,
            totalDebit : {$sum : {$cond :[{$eq : ["$type","DEBIT"]}, "$amount", 0]}},
            totalCredit : {$sum : {$cond :[{$eq : ["$type","CREDIT"]}, "$amount", 0]}},
        }},
        {$project : {_id : 0, balance : {$subtract : ["$totalCredit","$totalDebit"]}}}
    ])

    if(balanceData.length === 0){
        return 0
    }

    // return the calculated balance
    return balanceData[0].balance 
}

const Account = mongoose.model("Account", accountSchema)

module.exports = Account