const mongoose = require("mongoose")

const ledgerSchema = new mongoose.Schema({
    account : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Account",
        required : [true,"Account is required"],
        index : true,
        immutable : true
    },
    amount : {
        type : Number,
        required : [true,"Amount is required"],
        min : [0,"Amount must be greater than zero"],
        immutable : true
    },
    transaction : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Transaction",
        required : [true,"Transaction is required"],
        index : true,
        immutable : true
    },
    type : {
        type : String,
        required : [true,"Type is required"],
        enum : ["DEBIT", "CREDIT"],
        immutable : true
    }
})

const preventLedgerModification = () => {
    throw new Error("Ledger entries cannot be modified or deleted")
}

// Prevent any modifications or deletions to the ledger entries after they are created. 
// This ensures the integrity of the financial records.
ledgerSchema.pre("findOneAndUpdate", preventLedgerModification)
ledgerSchema.pre("findOneAndDelete", preventLedgerModification)
ledgerSchema.pre("updateOne", preventLedgerModification)
ledgerSchema.pre("deleteOne", preventLedgerModification)
ledgerSchema.pre("updateMany", preventLedgerModification)
ledgerSchema.pre("deleteMany", preventLedgerModification)
ledgerSchema.pre("remove", preventLedgerModification)
ledgerSchema.pre("update", preventLedgerModification)
ledgerSchema.pre("delete", preventLedgerModification)
ledgerSchema.pre("findByIdAndUpdate", preventLedgerModification)
ledgerSchema.pre("findOneAndRemove", preventLedgerModification)
ledgerSchema.pre("findByIdAndDelete", preventLedgerModification)
ledgerSchema.pre("findByIdAndRemove", preventLedgerModification)

const Ledger = mongoose.model("Ledger", ledgerSchema)

module.exports = Ledger