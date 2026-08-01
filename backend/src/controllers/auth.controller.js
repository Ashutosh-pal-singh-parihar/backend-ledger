const User = require("../models/user.model")
const jwt = require("jsonwebtoken")
const TokenBlacklist = require("../models/blacklist.model")

// Controller to handle user registration by creating a new user in 
// the database and returning a JWT token for authentication.
const userRegisterController = async (req, res) =>{
    const {email, name , password} = req.body
    const isExists = await User.findOne({email:email})

    if(isExists){
         return res.status(422).json({
            message : "user already exist",
            status : "failed"
         })
    }

    const user = await User.create({
        name : name,
        email : email,
        password : password
    })

    // Generate a JWT token for the newly registered user and send it in the response.
    const token = jwt.sign({ userId: user._id},process.env.JWT_SECRET, {expiresIn : '2d'})
    res.cookie("token", token)
    res.status(201).json({
        user : {
            _id : user._id,
            name : user.name,
            email : user.email
        },
        token : token,
        message : "user registered successfully",
        status : "success"
    })
} 

// Controller to handle user login by verifying the provided 
// credentials and returning a JWT token for authentication.
const userLoginController = async (req, res) =>{
    const {email, password} = req.body

    // Find the user by email and include the password field for comparison.
    const user = await User.findOne({email:email}).select("+password")

    if(!user){
        return res.status(401).json({
            message : "invalid credentials",
            status : "failed"
        })
    }

    const isValidPassword = await user.comparePassword(password)

    if(!isValidPassword){
        return res.status(401).json({
            message : "invalid credentials",
            status : "failed"
        })
    }

    // Generate a JWT token for the authenticated user and send it in the response.
    const token = jwt.sign({ userId : user._id},process.env.JWT_SECRET, {expiresIn : "2d"})
    res.cookie("token", token)
    res.status(200).json({
        user : {
            _id : user._id,
            name : user.name,
            email : user.email
        },
        token : token,
        message : "user logged in successfully",
        status : "success"
    })

}

// Controller to handle user logout by blacklisting the JWT token and clearing the cookie.
const userLogoutController = async (req, res) =>{
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(200).json({
            message : "user logged out successfully",
            status : "failed"
        })
    }


    await TokenBlacklist.create({
        token : token
    })
    res.clearCookie("token")

    return res.status(200).json({
        message : "user logged out successfully",
        status : "success"
    })
}

const getMeController = async (req, res)=>{
    const user = req.user

    if(!user){
        return res.status(404).json({
            message : "user not found",
            status : "failed"
        })
    }

    return res.status(200).json({
        user : {
            _id : user._id,
            name : user.name,
            email : user.email
        },
        message : "user fetched successfully",
        status : "success"
    })
}

module.exports = {
    userRegisterController,
    userLoginController,
    userLogoutController,
    getMeController
}