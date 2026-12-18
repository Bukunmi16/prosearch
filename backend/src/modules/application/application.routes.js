import express from "express";

import {
  createApplication,
  getMyApplications,
  getOrganisationApplications,
  getOrganisationApplicationById,
  updateApplicationStatus,
} from "./application.controller.js";

import {
  createApplicationSchema,
  updateApplicationStatusSchema,
} from "./application.validation.js";

import authenticateUser from "../../middleware/auth.middleware.js";

// Use the actual path and export name of your existing Organisation middleware.
import authenticateOrganisation from "../../middleware/organisation.auth.middleware.js";

import validate from "../../middleware/validate.js";

const router = express.Router();

// User routes
router.post(
  "/",
  authenticateUser,
  validate(createApplicationSchema),
  createApplication
);

router.get("/myapplications", authenticateUser, getMyApplications);

// Organisation routes
router.get(
  "/organisation",
  authenticateOrganisation,
  getOrganisationApplications
);

router.get(
  "/:id",
  authenticateOrganisation,
  getOrganisationApplicationById
);

router.patch(
  "/:id/status",
  authenticateOrganisation,
  validate(updateApplicationStatusSchema),
  updateApplicationStatus
);

export default router;
