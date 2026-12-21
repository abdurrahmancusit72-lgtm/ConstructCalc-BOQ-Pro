
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// Create Company Team Member
const createTeamMember = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "Please fill all required fields",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    const allowedRoles = [
      "client",
      "site_engineer",
      "quantity_surveyor",
    ];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: "Invalid team member role",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const member = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role,
      company: req.user.company,
    });

    res.status(201).json({
      message: "Team member created successfully!",
      member: {
        id: member._id,
        name: member.name,
        email: member.email,
        role: member.role,
        company: member.company,
      },
    });

  } catch (error) {
    console.error("Create Team Member Error:", error.message);

    res.status(500).json({
      message: "Server error while creating team member",
    });
  }
};

// Get Company Team Members
const getTeamMembers = async (req, res) => {
  try {
    const members = await User.find({
      company: req.user.company,
    })
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: members.length,
      members,
    });

  } catch (error) {
    console.error("Get Team Members Error:", error.message);

    res.status(500).json({
      message: "Server error while fetching team members",
    });
  }
};

module.exports = {
  createTeamMember,
  getTeamMembers,
};
