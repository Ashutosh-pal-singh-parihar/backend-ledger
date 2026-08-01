const mongoose = require("mongoose")

// This function is used to connect to the MongoDB database using the connection string provided in the environment variables.
function connectToDB() {
    mongoose.connect(process.env.MONGO_URI)
        .then(() => {
            console.log("server is connected to DB")
        })
        .catch(err => {
            console.log("Error connecting to DB" , err)
            process.exit(1)
        })

}


module.exports = connectToDB