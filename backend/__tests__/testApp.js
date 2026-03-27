const express = require("express");

const notesRoute = require("../routes/notesRoute");

const app = express();
app.use(express.json());
app.use("/api/notes", notesRoute);

module.exports = app;

