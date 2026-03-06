const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")

const userSchema = new mongoose.Schema({
    email : {
        type : String,
        required : [true,"Email is required"],
        trim : true,
        unique: true,
        lowercase: true,
        match : [/\S+@\S+\.\S+/, 'Please use a valid email address.']
    },
    name : {
        type : String,
        required : [true,"Name is required"],
    },
    password : {
        type : String,
        required : [true,"Password is required"],
        minlength : [6,"Password must be at least 6 characters long"],
        select : false
    },
    systemUser : {
        type : Boolean,
        default : false,
        immutable : true,
        select : false
    }
},{timestamps : true})


// Hash the password before saving the user to the database.
userSchema.pre("save", async function(next){
    if(!this.isModified("password")){
        return 
    }

    hash = await bcrypt.hash(this.password, 10)
    this.password = hash
    return 
})

// Method to compare the provided password with the hashed password stored in the database.
// This is used during login to authenticate the user.
userSchema.methods.comparePassword = async function(password){

    return await bcrypt.compare(password, this.password)

}

const User = mongoose.model("User", userSchema)

module.exports = User