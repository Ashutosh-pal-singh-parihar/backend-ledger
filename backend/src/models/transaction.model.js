const mongoose = require("mongoose")

const transactionSchema = new mongoose.Schema({
    fromAccount : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Account",
        required : [true,"From account is required"],
        index : true
    },
    toAccount : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Account",
        required : [true,"To account is required"],
        index : true
    },
    status : {
        type : String,
        required : [true,"Status is required"],
        enum : ["PENDING","COMPLETED","FAILED","REVERSED"],
        default : "PENDING"
    },
    amount : {
        type : Number,
        required : [true,"Amount is required"],
        min : [0,"Amount must be greater than zero"]
    },
    idempotencyKey : {
        type : String,
        required : [true,"Idempotency key is required"],
        unique : true,
        index : true
    },
    currency : {
        type : String,
        required : [true,"Currency is required"],
        enum : ["INR","USD","EUR"],
        default : "INR"
    }
},{timestamps : true
})

const Transaction = mongoose.model("Transaction", transactionSchema)

module.exports = Transaction