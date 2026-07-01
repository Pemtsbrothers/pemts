const express = require("express");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        project: "PEMTS",
        status: "running",
        version: "1.0.0"
    });
});

module.exports = app;
