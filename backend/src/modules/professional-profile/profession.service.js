import ProfessionalProfile from "./profession.model.js";
import AppError from "../../utils/AppError.js";
import deleteFromCloudinary from "../../utils/deleteFromCloudinary.js";
import uploadToCloudinary from "../../utils/uploadToCloudinary.js";
import cloudinary from "../../config/cloudinary.js";
import path from "path";
 
export const createProfile = async (userId, profileData) => {
  // Check if the user already has a profile
  const existingProfile = await ProfessionalProfile.findOne({
    user: userId,
  });

  if (existingProfile) {
    throw new AppError("Professional profile already exists", 400);
  }

  const profile = await ProfessionalProfile.create({
    user: userId,
    ...profileData,
  });

  return profile;
};


export const getMyProfile = async (userId) => {
  const profile = await ProfessionalProfile.findOne({
    user: userId,
  }).populate("user", "firstName lastName email");

  if (!profile) {
    throw new AppError("Professional profile not found", 404);
  }

  return profile;
};


export const updateProfile = async (userId, updateData) => {
  const profile = await ProfessionalProfile.findOneAndUpdate(
    { user: userId },
    { $set: updateData },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!profile) {
    throw new AppError("Professional profile not found", 404);
  }

  return profile;
};


export const getProfileById = async (profileId) => {
  const profile = await ProfessionalProfile.findById(profileId)
    .populate("user", "firstName lastName email");

  if (!profile) {
    throw new AppError("Professional profile not found", 404);
  }

  return profile;
};

export const uploadProfilePicture = async (userId, file) => {
  if (!file) {
    throw new AppError("Please select a profile picture", 400);
  }

  const profile = await ProfessionalProfile.findOne({ user: userId });

  if (!profile) {
    throw new AppError("Professional profile not found", 404);
  }

  const uploadedFile = await uploadToCloudinary(file, {
    folder: "healthcare-platform/profile-pictures",
    resourceType: "image",
    deliveryType: "upload",
  });

  const oldPicture = profile.profilePicture;

  try {
    profile.profilePicture = uploadedFile;
    await profile.save();
  } catch (error) {
    await deleteFromCloudinary(uploadedFile);
    throw error;
  }

  if (oldPicture?.publicId) {
    await deleteFromCloudinary(oldPicture);
  }

  return profile;
};



export const uploadCV = async (userId, file) => {
  if (!file) {
    throw new AppError("Please select a CV", 400);
  }

  if (file.mimetype !== "application/pdf") {
    throw new AppError("CV must be a PDF file", 400);
  }

  const profile = await ProfessionalProfile.findOne({ user: userId });

  if (!profile) {
    throw new AppError("Professional profile not found", 404);
  }

  const uploadedFile = await uploadToCloudinary(file, {
    folder: "healthcare-platform/cvs",
    resourceType: "raw",
    deliveryType: "authenticated",
  });

  const oldCV = profile.cv;

  try {
    profile.cv = uploadedFile;
    await profile.save();
  } catch (error) {
    await deleteFromCloudinary(uploadedFile);
    throw error;
  }

  if (oldCV?.publicId) {
    await deleteFromCloudinary(oldCV);
  }

  return {
    uploaded: true,
    originalName: uploadedFile.originalName,
  };
};


export const uploadCertificate = async (
  userId,
  qualificationId,
  file
) => {
  if (!file) {
    throw new AppError("Please select a certificate", 400);
  }

  const profile = await ProfessionalProfile.findOne({
    user: userId,
    "qualifications._id": qualificationId,
  });

  if (!profile) {
    throw new AppError("Qualification not found", 404);
  }

  const qualification = profile.qualifications.id(qualificationId);

  const resourceType = file.mimetype === "application/pdf"
    ? "raw"
    : "image";

  const uploadedFile = await uploadToCloudinary(file, {
    folder: "healthcare-platform/certificates",
    resourceType,
    deliveryType: "authenticated",
  });

  const oldCertificate = qualification.certificate;

  try {
    qualification.certificate = uploadedFile;
    await profile.save();
  } catch (error) {
    await deleteFromCloudinary(uploadedFile);
    throw error;
  }

  if (oldCertificate?.publicId) {
    await deleteFromCloudinary(oldCertificate);
  }

  return {
    uploaded: true,
    originalName: uploadedFile.originalName,
  };
};


export const deleteProfileFile = async (userId, fileType) => {
  const profile = await ProfessionalProfile.findOne({ user: userId });

  if (!profile) {
    throw new AppError("Professional profile not found", 404);
  }

  if (!["profilePicture", "cv"].includes(fileType)) {
    throw new AppError("Invalid file type", 400);
  }

  const file = profile[fileType];

  if (!file?.publicId) {
    throw new AppError("File not found", 404);
  }

  await deleteFromCloudinary(file);

  profile[fileType] = undefined;
  await profile.save();

  return { deleted: true };
};


export const deleteCertificate = async (
  userId,
  qualificationId
) => {
  const profile = await ProfessionalProfile.findOne({
    user: userId,
    "qualifications._id": qualificationId,
  });

  if (!profile) {
    throw new AppError("Qualification not found", 404);
  }

  const qualification = profile.qualifications.id(qualificationId);

  if (!qualification.certificate?.publicId) {
    throw new AppError("Certificate not found", 404);
  }

  await deleteFromCloudinary(qualification.certificate);

  qualification.certificate = undefined;
  await profile.save();

  return { deleted: true };
};

export const getDocumentUrl = async (
  userId,
  documentType,
  qualificationId
) => {
  const profile = await ProfessionalProfile.findOne({ user: userId });

  if (!profile) {
    throw new AppError("Professional profile not found", 404);
  }

  let file;

  if (documentType === "cv") {
    file = profile.cv;
  } else if (documentType === "certificate") {
    const qualification = profile.qualifications.id(qualificationId);

    if (!qualification) {
      throw new AppError("Qualification not found", 404);
    }

    file = qualification.certificate;
  } else {
    throw new AppError("Invalid document type", 400);
  }

  if (!file?.publicId) {
    throw new AppError("Document not found", 404);
  }

  // Use stored format, or extract it for older uploads.
  const format =
    file.format ||
    path.extname(file.originalName || "").slice(1).toLowerCase();

  if (!format) {
    throw new AppError("Document format could not be determined", 400);
  }

  const expiresAt = Math.floor(Date.now() / 1000) + 300;

  const url = cloudinary.utils.private_download_url(
    file.publicId,
    format,
    {
      resource_type: file.resourceType,
      type: file.deliveryType,
      expires_at: expiresAt,
      attachment: true,
    }
  );

  return {
    url,
    expiresAt,
  };
};