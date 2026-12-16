import express from "express";
import { getDocuments, createNewDocument } from "./document.controller.js";

const router = express.Router();

router.get('/', getDocuments)
router.post('/', createNewDocument)

export default router;