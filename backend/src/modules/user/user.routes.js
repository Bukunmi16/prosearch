import express from "express";

import {
  register,
  login,
  logout,
  getMe,
  getPublicUsers,
  getPublicUserById,
  activateUser, 
  deactivateUser,
} from "./user.controller.js";

import authenticateUser from "../../middleware/auth.middleware.js";
import authorizeRole from "../../middleware/role.middleware.js";
import validate from "../../middleware/validate.js";
import { reasonSchema } from "./user.validate.js";


const router = express.Router();

router.get("/", getPublicUsers);
router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", authenticateUser, getMe);

router.get("/:id", getPublicUserById);

// Admin routes
router.patch("/:id/activate", authenticateUser, authorizeRole("admin"), activateUser);

router.patch("/:id/deactivate", authenticateUser, authorizeRole("admin"), validate(reasonSchema), deactivateUser);

export default router;