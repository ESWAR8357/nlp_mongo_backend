const mongoose = require("mongoose");
require("dotenv").config();

async function viewDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB\n");

    const db = mongoose.connection.db;
    
    // Get all users
    const users = await db.collection("users").find({}).toArray();
    console.log("=== USERS ===");
    console.log(`Total: ${users.length}`);
    users.forEach((user, i) => {
      console.log(`\n${i + 1}. ${user.name}`);
      console.log(`   City: ${user.city}`);
      console.log(`   Age: ${user.age}`);
      console.log(`   Email: ${user.email || 'N/A'}`);
      console.log(`   ID: ${user._id}`);
    });

    // Get all orders
    const orders = await db.collection("orders").find({}).toArray();
    console.log("\n\n=== ORDERS ===");
    console.log(`Total: ${orders.length}`);
    orders.forEach((order, i) => {
      console.log(`\n${i + 1}. ${order.product || 'Product'}`);
      console.log(`   Amount: ${order.amount}`);
      console.log(`   Status: ${order.status}`);
      console.log(`   City: ${order.city}`);
    });

    process.exit(0);
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

viewDatabase();
