const mongoose = require("mongoose");
require("dotenv").config();

const User = require("./models/User");

const newUsers = [
  { name: "Priya Sharma", city: "Mumbai", age: 26, email: "priya@gmail.com" },
  { name: "Amit Patel", city: "Delhi", age: 31, email: "amit@gmail.com" },
  { name: "Sneha Reddy", city: "Bangalore", age: 23, email: "sneha@gmail.com" },
  { name: "Vikram Singh", city: "Pune", age: 29, email: "vikram@gmail.com" }
];

async function addUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    const added = await User.insertMany(newUsers);
    console.log(`\n✅ Added ${added.length} new users:`);
    added.forEach(user => {
      console.log(`   - ${user.name} from ${user.city}`);
    });

    process.exit(0);
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

addUsers();
