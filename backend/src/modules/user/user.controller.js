import {
  registerUser,
  loginUser,
  getMyDetails,
  refreshUserTokens,
  logoutUser,
} from "./user.service.js";

import * as userService from "./user.service.js";


const isProduction = process.env.NODE_ENV === "production";

const refreshCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/api/v1/auth",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const clearRefreshCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/api/v1/auth",
};

export const getPublicUsers = async (req, res, next) => {
  try {
    const result = await userService.getPublicUsers(req.query);

    res.status(200).json({
      success: true,
      data: result.users,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getPublicUserById = async (req, res, next) => {
  try {
    const user = await userService.getPublicUserById(req.params.id);

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// Register
export const register = async (req, res) => {
  try {
    const user = await registerUser({...req.body});

    res.status(201).json({
      success: true,
      message: "Registration successful",
      data: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const { user, accessToken, refreshToken } =
      await loginUser(email, password);

    res.cookie(
      "refreshToken",
      refreshToken,
      refreshCookieOptions
    );

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
        },
        accessToken,
      },
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};

// Refresh token
export const refreshToken = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;

    const { accessToken, refreshToken: newRefreshToken } =
      await refreshUserTokens(token);

    res.cookie(
      "refreshToken",
      newRefreshToken,
      refreshCookieOptions
    );

    res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      data: { accessToken },
    });
  } catch (error) {
    res.clearCookie(
      "refreshToken",
      clearRefreshCookieOptions
    );

    res.status(401).json({
      success: false,
      message: "Session expired. Please log in again.",
    });
  }
};

// Logout
export const logout = async (req, res) => {
  try {
    await logoutUser(req.cookies.refreshToken);

    res.clearCookie(
      "refreshToken",
      clearRefreshCookieOptions
    );

    res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to log out",
    });
  }
};

// Get current user
export const getMe = async (req, res) => {
  const data = await getMyDetails(req.user.id);  
  
  res.status(200).json({
    success: true,
    data: data
  });
};


export const activateUser = async (req, res, next) => {
  try {
    const user = await userService.activateUser(
      req.params.id,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "User activated successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};


export const deactivateUser = async (req, res, next) => {
  try {
    const user = await userService.deactivateUser(
      req.params.id,
      req.user.id,
      req.body.reason
    );

    res.status(200).json({
      success: true,
      message: "User deactivated successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};