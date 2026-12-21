
require("dotenv").config();

const mongoose = require("mongoose");
const User = require("./models/User");
const Company = require("./models/Company");

const makeAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    // Find existing testing admin account
    const user = await User.findOne({
      email: "testuser@example.com",
    });

    if (!user) {
      console.log("Testing user not found!");
      return;
    }

    // Check if company is already assigned
    if (user.company) {
      console.log("This user already has a company!");
      return;
    }

    // Create company workspace
    const company = await Company.create({
      companyName: "ConstructCalc Construction",
      owner: user._id,
      city: "Peshawar",
    });

    // Assign admin role and company
    user.role = "builder_admin";
    user.company = company._id;

    await user.save();

    console.log("Builder Admin and Company Created Successfully!");
    console.log("Admin:", user.name);
    console.log("Role:", user.role);
    console.log("Company:", company.companyName);
    console.log("City:", company.city);

  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

makeAdmin();
