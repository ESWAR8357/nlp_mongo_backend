const axios = require("axios");

function createFallbackQuery(question) {
  const q = question.toLowerCase();
  
  // Detect collection
  const collection = q.includes("order") ? "orders" : "users";
  
  // Detect filters
  const filter = {};
  
  // Name detection
  const nameMatch = q.match(/named?\s+([a-z]+)/i);
  if (nameMatch) {
    filter.name = new RegExp(nameMatch[1], 'i');
  }
  
  // City detection
  const cities = ["bangalore", "mumbai", "delhi", "pune", "hyderabad"];
  for (const city of cities) {
    if (q.includes(city)) {
      filter.city = city.charAt(0).toUpperCase() + city.slice(1);
    }
  }
  
  // Age detection
  const ageMatch = q.match(/(older|greater|above|more)\s+than\s+(\d+)/);
  if (ageMatch) {
    filter.age = { $gt: parseInt(ageMatch[2]) };
  }
  
  const ageLessMatch = q.match(/(younger|less|below)\s+than\s+(\d+)/);
  if (ageLessMatch) {
    filter.age = { $lt: parseInt(ageLessMatch[2]) };
  }
  
  // Status detection
  if (q.includes("delivered")) filter.status = "delivered";
  if (q.includes("pending")) filter.status = "pending";
  if (q.includes("cancelled")) filter.status = "cancelled";
  
  // Limit detection - only use limit 1 if explicitly requested
  const limitMatch = q.match(/\b(one|1|single)\b/);
  const showAllMatch = q.match(/\b(all|every)\b/);
  const limit = limitMatch && !showAllMatch ? 1 : 10;
  
  console.log("Fallback query:", { collection, filter, limit });
  return { collection, filter, limit };
}

async function generateMongoQuery(question) {
  try {
    const prompt = `Convert this question into a MongoDB query structure.

Question: ${question}

You must respond with ONLY this exact JSON format:
{"collection": "users", "filter": {"city": "Bangalore"}, "limit": 1}

Rules:
- collection must be "users" or "orders"
- filter is the MongoDB query object
- limit is a number

JSON:`;

    console.log("Calling Ollama...");
    const response = await axios.post(
      "http://localhost:11434/api/generate",
      {
        model: "tinyllama",
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.1,
          top_p: 0.9
        }
      },
      { timeout: 30000 }
    );

    let text = response.data.response.trim();
    console.log("Ollama response:", text);

    const firstBrace = text.indexOf("{");
    if (firstBrace === -1) {
      console.log("No JSON found, using fallback");
      return createFallbackQuery(question);
    }

    let braceCount = 0;
    let lastBrace = -1;
    for (let i = firstBrace; i < text.length; i++) {
      if (text[i] === "{") braceCount++;
      if (text[i] === "}") {
        braceCount--;
        if (braceCount === 0) {
          lastBrace = i;
          break;
        }
      }
    }

    if (lastBrace === -1) {
      console.log("Invalid JSON structure, using fallback");
      return createFallbackQuery(question);
    }

    const jsonString = text.substring(firstBrace, lastBrace + 1);
    console.log("Extracted JSON:", jsonString);
    
    let parsed = JSON.parse(jsonString);
    console.log("Parsed query:", parsed);
    
    // Handle nested structure (tinyllama sometimes wraps in assistant field)
    if (parsed.assistant && typeof parsed.assistant === 'object') {
      parsed = parsed.assistant;
    }
    
    if (!parsed.collection) {
      console.log("Missing collection field, using fallback");
      return createFallbackQuery(question);
    }
    
    parsed.collection = parsed.collection.toLowerCase().trim();
    parsed.filter = parsed.filter || {};
    parsed.limit = parsed.limit || 10;
    
    return parsed;

  } catch (error) {
    console.error("Ollama Error:", error.response?.data || error.message);
    console.log("Using fallback query");
    return createFallbackQuery(question);
  }
}

module.exports = generateMongoQuery;
