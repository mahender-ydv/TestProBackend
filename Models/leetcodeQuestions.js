const mongoose = require("mongoose");

const dsaquestionSchema = new mongoose.Schema({
  title: String,
  difficulty: String,
  topic: String,
  link: String,
});

module.exports = mongoose.model("DSAQuestion", dsaquestionSchema);
