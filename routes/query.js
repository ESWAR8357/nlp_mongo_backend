const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

const generateMongoQuery = require("../services/aiService");
const validateQuery = require("../security/queryValidator");
const QueryLog = require("../models/QueryLog");

router.post("/", async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({ error: "Question is required" });
    }

    // STEP 1: Generate Mongo query using AI
    const aiQuery = await generateMongoQuery(question);

    // STEP 2: Validate query for security
    validateQuery(aiQuery);
    
    console.log("Executing query:", JSON.stringify(aiQuery));

    // STEP 3: Execute safely
    const db = mongoose.connection.db;
    let data;

    if (aiQuery.limit === 1) {
      data = await db
        .collection(aiQuery.collection)
        .findOne(aiQuery.filter);
    } else {
      data = await db
        .collection(aiQuery.collection)
        .find(aiQuery.filter)
        .limit(aiQuery.limit || 50)
        .toArray();
    }

    // STEP 4: SAVE QUERY LOG ✅
    await QueryLog.create({
      question,
      generatedQuery: aiQuery
    });

    // STEP 5: Return response
    res.json({
      question,
      generatedQuery: aiQuery,
      data
    });

  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
