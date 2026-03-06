const mongoose = require("mongoose")

const tokenBlacklistSchema = new mongoose.Schema({
    token : {
        type : String,
        required : true,
        unique : true
    }
},{timestamps : true})

tokenBlacklistSchema.index({createdAt : 1},{
    expireAfterSeconds : 60*60*24*3 // "3 days"
})

// This model is used to store the blacklisted tokens in the database. 
// The tokens will be automatically removed after 3 days using the TTL index.
const TokenBlacklist = mongoose.model("TokenBlacklist", tokenBlacklistSchema)

module.exports = TokenBlacklist