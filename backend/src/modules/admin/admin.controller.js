import * as adminService from "./admin.service.js";

// DASHBOARD
export const getDashboardStats = async (req, res, next) => {
  try {
    const stats = await adminService.getDashboardStats();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

// USERS
export const getAllUsers = async (req, res, next) => {
  try {
    const result = await adminService.getAllUsers(req.query);

    res.status(200).json({
      success: true,
      data: result.users,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const result = await adminService.getUserById(req.params.id);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// ORGANISATIONS
export const getAllOrganisations = async (req, res, next) => {
  try {
    const result = await adminService.getAllOrganisations(req.query);

    res.status(200).json({
      success: true,
      data: result.organisations,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getOrganisationById = async (req, res, next) => {
  try {
    const organisation =
      await adminService.getOrganisationById(req.params.id);

    res.status(200).json({
      success: true,
      data: organisation,
    });
  } catch (error) {
    next(error);
  }
};

// JOBS
export const getAllJobs = async (req, res, next) => {
  try {
    const result = await adminService.getAllJobs(req.query);

    res.status(200).json({
      success: true,
      data: result.jobs,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getJobById = async (req, res, next) => {
  try {
    const job = await adminService.getJobById(req.params.id);

    res.status(200).json({
      success: true,
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

export const closeJobListing = async (req, res, next) => {
  try {
    const job = await adminService.closeJobListing(
      req.params.id,
      req.user.id,
      req.body.reason
    );

    res.status(200).json({
      success: true,
      message: "Job listing closed successfully",
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllProfessionalProfiles = async (req, res, next) => {
  try {
    const result =
      await adminService.getAllProfessionalProfiles(req.query);

    res.status(200).json({
      success: true,
      data: result.profiles,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getProfessionalProfileById = async (req, res, next) => {
  try {
    const profile =
      await adminService.getProfessionalProfileById(req.params.id);

    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};