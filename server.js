require("dotenv").config() 

const app = require("./src/app")
const connectToDB = require("./src/config/db.config")

connectToDB() // used to connect to database before starting the server

app.listen(3000, () => { // used to start the server
    console.log("Server is running on port 3000")
})