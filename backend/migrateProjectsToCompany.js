
require("dotenv").config();

const mongoose = require("mongoose");
const User = require("./models/User");
const Project = require("./models/Project");

const migrateProjects = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected!");

    const users = await User.find({
      company: { $ne: null },
    }).select("_id name email company");

    let totalUpdated = 0;

    for (const user of users) {
      const result = await Project.updateMany(
        {
          createdBy: user._id,
          $or: [
            { company: { $exists: false } },
            { company: null },
          ],
        },
        {
          $set: { company: user.company },
        }
      );

      totalUpdated += result.modifiedCount;

      console.log(
        `${user.email}: ${result.modifiedCount} project(s) linked`
      );
    }

    const remaining = await Project.countDocuments({
      $or: [
        { company: { $exists: false } },
        { company: null },
      ],
    });

    console.log("--------------------------------");
    console.log("Migration Completed!");
    console.log("Projects linked:", totalUpdated);
    console.log("Projects still without company:", remaining);

  } catch (error) {
    console.error("Migration Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

migrateProjects();
