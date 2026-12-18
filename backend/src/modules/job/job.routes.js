
import express from "express";

import {
  createJob,
  getJobs,
  getJobById,
  getOrganisationJobs,
  updateJob,
  closeJob,
} from "./job.controller.js";

import {
  createJobSchema,
  updateJobSchema,
} from "./job.validation.js";

import authenticateOrganisation from "../../middleware/organisation.auth.middleware.js";
import validate from "../../middleware/validate.js";

const router = express.Router();

// Public routes
router.get("/", getJobs);

// Organisation-only routes
router.get(
  "/mine",
  authenticateOrganisation,
  getOrganisationJobs
);


router.post(
    "/",
    authenticateOrganisation,
    validate(createJobSchema),
    createJob
);

router.get("/:id", getJobById);

router.patch(
    "/:id/close",
    authenticateOrganisation,
    closeJob
);

router.patch(
  "/:id",
  authenticateOrganisation,
  validate(updateJobSchema),
  updateJob
);

export default router;
