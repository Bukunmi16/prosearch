
import multer from "multer";

const storage = multer.memoryStorage();

const createUpload = (allowedTypes) => {
  return multer({
    storage,
    fileFilter: (req, file, cb) => {
      if (allowedTypes.includes(file.mimetype)) {
        return cb(null, true);
      }

      const error = new Error("Unsupported file type");
      error.statusCode = 400;
      cb(error);
    },
    limits: {
      fileSize: 5 * 1024 * 1024,
    },
  });
};

export const uploadImage = createUpload([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const uploadDocument = createUpload([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);
