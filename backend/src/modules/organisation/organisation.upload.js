
import multer from "multer";
import AppError from "../../utils/AppError.js";

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (!allowedTypes.includes(file.mimetype)) {
    return cb(
      new AppError(
        "Only JPEG, PNG and WebP images are allowed",
        400
      )
    );
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 2,
  },
});

const uploadOrganisationImages = upload.fields([
  {
    name: "profilePicture",
    maxCount: 1,
  },
  {
    name: "coverImage",
    maxCount: 1,
  },
]);

export default uploadOrganisationImages;
