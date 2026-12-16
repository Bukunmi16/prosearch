import { getAllDocuments, createDocument } from "./document.service.js";

export const createNewDocument = async (req, res) => {
    try {
        const document = await createDocument(req.body);

        res.status(201).json({
            success: true,
            data: document
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error creating document",
            error: error.message
        });
    }
}

export const getDocuments = async (req, res) => {
    try {
        const documents = await getAllDocuments();
        res.status(200).json({
            success: true,
            data: documents
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching documents",
            error: error.message
        });
    }
}