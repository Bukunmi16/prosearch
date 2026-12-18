import * as organisationService from "./organisation.service.js";

const refreshCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite:
    process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/api/organisations",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const clearRefreshCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite:
    process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/api/organisations",
};

const setRefreshCookie = (res, token) => {
  res.cookie(
    "organisationRefreshToken",
    token,
    refreshCookieOptions
  );
};

const clearRefreshCookie = (res) => {
  res.clearCookie(
    "organisationRefreshToken",
    clearRefreshCookieOptions
  );
};

export const getPublicOrganisations = async (req, res, next) => {
  try {
    const result = await organisationService.getPublicOrganisations(
      req.query
    );

    res.status(200).json({
      success: true,
      data: result.organisations,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getPublicOrganisationById = async (req, res, next) => {
  try {
    const organisation =
      await organisationService.getPublicOrganisationById(req.params.id);

    res.status(200).json({
      success: true,
      data: organisation,
    });
  } catch (error) {
    next(error);
  }
};

export const register = async (req, res, next) => {
  try {
    const result =
      await organisationService.registerOrganisation(
        req.body,
        req.files
      );

    setRefreshCookie(res, result.refreshToken);

    res.status(201).json({
      success: true,
      message: "Organisation registered successfully",
      data: {
        organisation: result.organisation,
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const result =
      await organisationService.loginOrganisation(
        req.body.email,
        req.body.password
      );

    setRefreshCookie(res, result.refreshToken);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        organisation: result.organisation,
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies.organisationRefreshToken;

    const result =
      await organisationService.refreshOrganisationTokens(token);

    setRefreshCookie(res, result.refreshToken);

    res.status(200).json({
      success: true,
      message: "Token refreshed successfully",
      data: {
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const token = req.cookies.organisationRefreshToken;

    await organisationService.logoutOrganisation(token);

    clearRefreshCookie(res);

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const getMyOrganisation = async (req, res, next) => {
  try {
    const organisation =
      await organisationService.getMyOrganisation(
        req.organisation.id
      );

    res.status(200).json({
      success: true,
      data: organisation,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrganisation = async (req, res, next) => {
  try {
    const organisation =
      await organisationService.updateOrganisation(
        req.organisation.id,
        req.body,
        req.files
      );

    res.status(200).json({
      success: true,
      message: "Organisation updated successfully",
      data: organisation,
    });
  } catch (error) {
    next(error);
  }
};

export const verifyOrganisation = async (req, res, next) => {
  try {
    const organisation = await organisationService.verifyOrganisation(
      req.params.id,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Organisation verified successfully",
      data: organisation,
    });
  } catch (error) {
    next(error);
  }
};


export const rejectOrganisation = async (req, res, next) => {
  try {
    const organisation = await organisationService.rejectOrganisation(
      req.params.id,
      req.user.id,
      req.body.reason
    );

    res.status(200).json({
      success: true,
      message: "Organisation rejected successfully",
      data: organisation,
    });
  } catch (error) {
    next(error);
  }
};


export const activateOrganisation = async (req, res, next) => {
  try {
    const organisation = await organisationService.activateOrganisation(
      req.params.id
    );

    res.status(200).json({
      success: true,
      message: "Organisation activated successfully",
      data: organisation,
    });
  } catch (error) {
    next(error);
  }
};


export const deactivateOrganisation = async (req, res, next) => {
  try {
    const organisation = await organisationService.deactivateOrganisation(
      req.params.id,
      req.user.id,
      req.body.reason
    );

    res.status(200).json({
      success: true,
      message: "Organisation deactivated successfully",
      data: organisation,
    });
  } catch (error) {
    next(error);
  }
};