const mongoose = require("mongoose");

const QueryLogSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  generatedQuery: {
    type: Object,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("QueryLog", QueryLogSchema);
