import User from "./user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import mongoose from "mongoose";


const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

// Generate both tokens
const generateTokens = (user) => {
  const accessToken = jwt.sign(
    {
      userId: user._id,
      type: "access",
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
    }
  );

  const refreshToken = jwt.sign(
    {
      userId: user._id,
      type: "refresh",
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || "7d",
    }
  );

  return { accessToken, refreshToken };
};


export const getPublicUsers = async ({ search, page = 1, limit = 10 }) => {
  const filter = {
    role: "user",
    isActive: true,
  };

  if (search) {
    const searchRegex = new RegExp(search, "i");

    filter.$or = [
      { firstName: searchRegex },
      { lastName: searchRegex },
    ];
  }

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find(filter)
      .select("firstName lastName profilePicture.url createdAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getPublicUserById = async (userId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID", 400);
  }

  const user = await User.findOne({
    _id: userId,
    role: "user",
    isActive: true,
  })
    .select("firstName lastName profilePicture.url createdAt")
    .lean();

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return user;
};

// Register
export const registerUser = async (data) => {
  const { firstName, lastName, email, password, role } = data;

  if (role === "admin") {
    throw new Error("Admin accounts cannot be created publicly");
  }
 const existingEmail = email.toLowerCase();
  const existingUser = await User.findOne({
    email: email
  });

  if (existingUser) {
    throw new Error("Email already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    firstName,
    lastName,
    email,
    password: hashedPassword,
    role,
  });

  return user;
};

// Login
export const loginUser = async (email, password) => {
  const user = await User.findOne({
    email: email.toLowerCase(),
  }).select("+password");

  if (!user) {
    throw new Error("Invalid email or password");
  }

  if (!user.isActive) {
    throw new Error("Your account has been deactivated");
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    throw new Error("Invalid email or password");
  }

  const tokens = generateTokens(user);

  // Save only the hashed refresh token
  user.refreshTokenHash = hashToken(tokens.refreshToken);
  await user.save();

  return {
    user,
    ...tokens,
  };
};

// Refresh access token and rotate refresh token
export const refreshUserTokens = async (refreshToken) => {
  if (!refreshToken) {
    throw new Error("Refresh token required");
  }

  const decoded = jwt.verify(
    refreshToken,
    process.env.JWT_REFRESH_SECRET
  );

  if (decoded.type !== "refresh") {
    throw new Error("Invalid refresh token");
  }

  const user = await User.findById(decoded.userId)
    .select("+refreshTokenHash");

  if (!user || !user.isActive || !user.refreshTokenHash) {
    throw new Error("Invalid refresh session");
  }

  const incomingHash = hashToken(refreshToken);

  if (incomingHash !== user.refreshTokenHash) {
    throw new Error("Refresh token has been revoked or already used");
  }

  const tokens = generateTokens(user);
  const newHash = hashToken(tokens.refreshToken);

  // Atomic update prevents reuse of the old refresh token
  const result = await User.updateOne(
    {
      _id: user._id,
      refreshTokenHash: incomingHash,
    },
    {
      $set: { refreshTokenHash: newHash },
    }
  );

  if (result.modifiedCount !== 1) {
    throw new Error("Refresh session is no longer valid");
  }

  return tokens;
};

// Logout
export const logoutUser = async (refreshToken) => {
  if (!refreshToken) return;

  try {
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET
    );

    await User.updateOne(
      {
        _id: decoded.userId,
        refreshTokenHash: hashToken(refreshToken),
      },
      {
        $unset: { refreshTokenHash: "" },
      }
    );
  } catch {
    // An expired or invalid refresh token cannot maintain a session.
  }
};

export const getMyDetails = async (userId) => {
  const user = await User.findById(userId).select("-password -refreshTokenHash");
  return user
}


// Prevent admins from modifying their own accounts
// or another admin's account.
const getManageableUser = async (userId, adminId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new AppError("Invalid user ID", 400);
  }

  if (userId.toString() === adminId.toString()) {
    throw new AppError("You cannot modify your own admin account", 403);
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (user.role === "admin") {
    throw new AppError("You cannot modify another admin account", 403);
  }

  return user;
};


// Activate user
export const activateUser = async (userId, adminId) => {
  const user = await getManageableUser(userId, adminId);

  if (user.isActive) {
    throw new AppError("User is already active", 400);
  }

  user.isActive = true;
  user.deactivationReason = null;
  user.deactivatedBy = null;
  user.deactivatedAt = null;

  await user.save();

  return user;
};


// Deactivate user
export const deactivateUser = async (
  userId,
  adminId,
  reason
) => {
  if (!reason || !reason.trim()) {
    throw new AppError("A deactivation reason is required", 400);
  }

  const user = await getManageableUser(userId, adminId);

  if (!user.isActive) {
    throw new AppError("User is already inactive", 400);
  }

  user.isActive = false;
  user.deactivationReason = reason.trim();
  user.deactivatedBy = adminId;
  user.deactivatedAt = new Date();

  await user.save();

  return user;
};