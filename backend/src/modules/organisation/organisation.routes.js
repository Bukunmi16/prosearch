import express from "express";

import { register, login, refreshToken, logout, getPublicOrganisations, getPublicOrganisationById, getMyOrganisation, updateOrganisation,} from "./organisation.controller.js";
import { verifyOrganisation, rejectOrganisation, activateOrganisation, deactivateOrganisation, } from "./organisation.controller.js";
import { reasonSchema, registerOrganisationSchema, loginOrganisationSchema, updateOrganisationSchema, } from "./organisation.validation.js";


import uploadOrganisationImages from "./organisation.upload.js";

import authorizeRole from "../../middleware/authorizeRole.js";
import authenticateOrganisation from "../../middleware/organisation.auth.middleware.js";


import validate from "../../middleware/validate.js";

const router = express.Router();

// Public routes
router.get("/", getPublicOrganisations);

router.post(
  "/register",
  uploadOrganisationImages,
  validate(registerOrganisationSchema),
  register
);

router.post(
  "/login",
  validate(loginOrganisationSchema),
  login
);

router.post("/refresh-token", refreshToken);

router.post("/logout", logout);

// Protected routes
router.get(
  "/me",
  authenticateOrganisation,
  getMyOrganisation
);

router.patch(
  "/me",
  authenticateOrganisation,
  uploadOrganisationImages,
  validate(updateOrganisationSchema),
  updateOrganisation
);

router.get("/:id", getPublicOrganisationById);

// Admin routes
router.patch(
  "/:id/verify",
  authenticateUser,
  authorizeRole("admin"),
  verifyOrganisation
);

router.patch(
  "/:id/reject",
  authenticateUser,
  authorizeRole("admin"),
  validate(reasonSchema),
  rejectOrganisation
);

router.patch(
  "/:id/activate",
  authenticateUser,
  authorizeRole("admin"),
  activateOrganisation
);

router.patch(
  "/:id/deactivate",
  authenticateUser,
  authorizeRole("admin"),
  validate(reasonSchema),
  deactivateOrganisation
);

export default router;
