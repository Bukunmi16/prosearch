import { z } from "zod";
import express from "express";

import authMiddleware from "../../middleware/auth.middleware.js";
import authorizeRole from "../../middleware/role.middleware.js"
import validate from "../../middleware/validate.js";


import {
  createProfileController,
  getMyProfileController,
  updateProfileController,
  getProfileByIdController,
  uploadProfilePictureController,
  deleteProfileFileController,
  uploadCertificateController,
  deleteCertificateController,
  getDocumentUrlController,
  uploadCVController,
  verifyProfessionalProfile, 
  rejectProfessionalProfile
  getPublicProfessionalProfiles,
  getPublicProfessionalProfileById,
} from "./profession.controller.js";

import {
  createProfileSchema,
  updateProfileSchema,
  getProfileByIdSchema,
  reasonSchema
} from "./profession.validate.js";

import { uploadDocument, uploadImage } from "../../middleware/upload.js";

const router = express.Router();

router.get("/", getPublicProfessionalProfiles);

// Create professional profile
router.post(
  "/",
  authMiddleware,
  validate(createProfileSchema),
  createProfileController
);

// Get logged-in professional's profile
router.get(
  "/me",
  authMiddleware,
  getMyProfileController
);

// Update logged-in professional's profile
router.patch(
  "/me",
  authMiddleware,
  validate(updateProfileSchema),
  updateProfileController
);


// Upload profile picture
router.patch(
  "/me/profile-picture",
  authMiddleware,
  uploadImage.single("profilePicture"),
  uploadProfilePictureController
);

// Upload CV
router.patch(
  "/me/cv",
  authMiddleware,
  uploadDocument.single("cv"),
  uploadCVController
);

// Delete profile picture or CV
router.delete(
  "/me/files/:fileType",
  authMiddleware,
  validate(
    z.object({
      params: z.object({
        fileType: z.enum(["profilePicture", "cv"]),
      }),
    })
  ),
  deleteProfileFileController
);

// Upload qualification certificate
router.post(
  "/me/qualifications/:qualificationId/certificate",
  authMiddleware,
  validate(
    z.object({
      params: z.object({
        qualificationId: z.string().regex(/^[0-9a-fA-F]{24}$/),
      }),
    })
  ),
  uploadDocument.single("certificate"),
  uploadCertificateController
);

// Delete qualification certificate
router.delete(
  "/me/qualifications/:qualificationId/certificate",
  authMiddleware,
  validate(
    z.object({
      params: z.object({
        qualificationId: z.string().regex(/^[0-9a-fA-F]{24}$/),
      }),
    })
  ),
  deleteCertificateController
);

// Generate temporary document URL
router.get(
  "/me/documents/cv",
  authMiddleware,
  (req, res, next) => {
    req.params.documentType = "cv";
    next();
  },
  getDocumentUrlController
);

router.get(
  "/me/qualifications/:qualificationId/certificate/download",
  authMiddleware,
  validate(
    z.object({
      params: z.object({
        qualificationId: z.string().regex(/^[0-9a-fA-F]{24}$/),
      }),
    })
  ),
  (req, res, next) => {
    req.params.documentType = "certificate";
    next();
  },
  getDocumentUrlController
);

router.get("/:id", getPublicProfessionalProfileById);

// Get another professional's profile
router.get(
  "/:id",
  validate(getProfileByIdSchema),
  getProfileByIdController
);

// Admin routes
router.patch(
  "/:id/verify",
  authenticateUser,
  authorizeRole("admin"),
  verifyProfessionalProfile
);

router.patch(
  "/:id/reject",
  authenticateUser,
  authorizeRole("admin"),
  validate(reasonSchema),
  rejectProfessionalProfile
);

export default router;