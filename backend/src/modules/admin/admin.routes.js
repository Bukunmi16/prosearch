import express from "express";

import {
  getDashboardStats,
  getAllUsers,
  getUserById,
  getAllOrganisations,
  getOrganisationById,
  getAllJobs,
  getJobById,
  closeJobListing,
  getAllProfessionalProfiles,
  getProfessionalProfileById
} from "./admin.controller.js";

import {
  getUsersSchema,
  getOrganisationsSchema,
  getJobsSchema,
  getProfessionalProfilesSchema
} from "./admin.validate.js";

import { reasonSchema } from "../user/user.validate.js";

import validate from "../../middleware/validate.js";
import authenticateUser from "../../middleware/auth.middleware.js";
import authorizeRole from "../../middleware/role.middleware.js";

const router = express.Router();

router.use(authenticateUser, authorizeRole("admin"));

// Dashboard
router.get("/dashboard", getDashboardStats);

// Users
router.get("/users", validate(getUsersSchema), getAllUsers);
router.get("/users/:id", getUserById);

// Organisations
router.get(
  "/organisations",
  validate(getOrganisationsSchema),
  getAllOrganisations
);
router.get("/organisations/:id", getOrganisationById);

// Jobs
router.get("/jobs", validate(getJobsSchema), getAllJobs);
router.get("/jobs/:id", getJobById);

router.patch(
  "/jobs/:id/close",
  validate(reasonSchema),
  closeJobListing
);

router.get(
  "/professional-profiles",
  validate(getProfessionalProfilesSchema),
  getAllProfessionalProfiles
);

router.get(
  "/professional-profiles/:id",
  getProfessionalProfileById
);

export default router;