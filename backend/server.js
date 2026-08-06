require("dotenv").config() 

const path = require("path")
const express = require("express")
const app = require("./src/app")
const connectToDB = require("./src/config/db.config")

const port = process.env.PORT || 3000

if (process.env.NODE_ENV === "production") {
    const frontendPath = path.join(__dirname, "..", "frontend", "dist");
    app.use(express.static(frontendPath));

    app.get(/^(?!\/api).*/, (req, res) => {
        res.sendFile(path.join(frontendPath, "index.html"));
    });
}

connectToDB() // used to connect to database before starting the server

app.listen(port, () => { // used to start the server
    console.log(`Server is running on port ${port}`)
})