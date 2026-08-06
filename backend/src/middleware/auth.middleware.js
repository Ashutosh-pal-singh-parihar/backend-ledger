const User = require("../models/user.model")
const jwt = require("jsonwebtoken")
const TokenBlacklist = require("../models/blackList.model")

// Middleware to authenticate the user by verifying the JWT token and checking if it's blacklisted.
const authMiddleware = async (req, res, next) =>{

    const token = req.cookies.token || req.headers.authorization?.split(" ")[1]
    if(!token){
        return res.status(401).json({
            message : "unauthorized access, token missing",
            status : "failed"
        })
    }

    const isBlacklisted = await TokenBlacklist.findOne({token : token})
    if(isBlacklisted){
        return res.status(401).json({
            message : "unauthorized access, token is blacklisted",
            status : "failed"
        })
    }

    try {
       const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await User.findById(decoded.userId)

        if (!user) {
            return res.status(401).json({
                message: "User not found",
                status: "failed"
            })
        }

        req.user = user

        return next()

    } catch (error) {
        return res.status(401).json({
            message : "unauthorized access, invalid token",
            status : "failed"
        })
    }

}

// Middleware to authenticate system users by verifying the JWT token, 
// checking if it's blacklisted, and ensuring the user has systemUser flag set to true.
const authSystemUserMiddleware = async (req, res, next) =>{

    const token = req.cookies.token || req.headers.authorization?.split(" ")[1]
    if(!token){
        return res.status(401).json({
            message : "unauthorized access, token missing",
            status : "failed"
        })
    }

     const isBlacklisted = await TokenBlacklist.findOne({token : token})
    if(isBlacklisted){
        return res.status(401).json({
            message : "unauthorized access, token is blacklisted",
            status : "failed"
        })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await User.findById(decoded.userId).select("+systemUser")
        if (!user.systemUser){
            return res.status(403).json({
                message : "forbidden access, system user only",
                status : "failed"
            })
        }

        req.user = user
        return next()

    } catch (error) {
        return res.status(401).json({
            message : "unauthorized access, invalid token",
            status : "failed"
        })

    }

}

module.exports = {
    authMiddleware,
    authSystemUserMiddleware
}