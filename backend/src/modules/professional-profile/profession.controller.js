import { createProfile,  getMyProfile,  updateProfile,  getProfileById, uploadProfilePicture, uploadCV, uploadCertificate, deleteProfileFile, deleteCertificate, getDocumentUrl,  } from "./profession.service.js";
import * as professionalProfileService from "./professionalProfile.service.js";


export const getPublicProfessionalProfiles = async (req, res, next) => {
  try {
    const result =
      await professionalProfileService.getPublicProfessionalProfiles(
        req.query
      );

    res.status(200).json({
      success: true,
      data: result.profiles,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getPublicProfessionalProfileById = async (
  req,
  res,
  next
) => {
  try {
    const profile =
      await professionalProfileService.getPublicProfessionalProfileById(
        req.params.id
      );

    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

export const createProfileController = async (req, res, next) => {
  try {
    const profile = await createProfile(req.user.id, req.body);

    return res.status(201).json({
      success: true,
      message: "Professional profile created successfully",
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};


export const getMyProfileController = async (req, res, next) => {
  try {
    const profile = await getMyProfile(req.user.id);

    return res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};


export const updateProfileController = async (req, res, next) => {
  try {
    const profile = await updateProfile(req.user.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Professional profile updated successfully",
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};


export const getProfileByIdController = async (req, res, next) => {
  try {
    const profile = await getProfileById(req.params.id);

    return res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};


export const uploadProfilePictureController = async (req, res, next) => {
  try {
    const profile = await uploadProfilePicture(req.user.id, req.file);

    return res.status(200).json({
      success: true,
      message: "Profile picture uploaded successfully",
      data: profile.profilePicture,
    });
  } catch (error) {
    next(error);
  }
};


export const uploadCVController = async (req, res, next) => {
  try {
    const result = await uploadCV(req.user.id, req.file);

    return res.status(200).json({
      success: true,
      message: "CV uploaded successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


export const uploadCertificateController = async (req, res, next) => {
  try {
    const result = await uploadCertificate(
      req.user.id,
      req.params.qualificationId,
      req.file
    );

    return res.status(200).json({
      success: true,
      message: "Certificate uploaded successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


export const deleteProfileFileController = async (req, res, next) => {
  try {
    const result = await deleteProfileFile(
      req.user.id,
      req.params.fileType
    );

    return res.status(200).json({
      success: true,
      message: "File deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


export const deleteCertificateController = async (req, res, next) => {
  try {
    const result = await deleteCertificate(
      req.user.id,
      req.params.qualificationId
    );

    return res.status(200).json({
      success: true,
      message: "Certificate deleted successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


export const getDocumentUrlController = async (req, res, next) => {
  try {
    const result = await getDocumentUrl(
      req.user.id,
      req.params.documentType,
      req.params.qualificationId
    );

    return res.status(200).json({
      success: true,
      message: "Document URL generated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


export const verifyProfessionalProfile = async (req, res, next) => {
  try {
    const profile =
      await professionalProfileService.verifyProfessionalProfile(
        req.params.id,
        req.user.id
      );

    res.status(200).json({
      success: true,
      message: "Professional profile verified successfully",
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};


export const rejectProfessionalProfile = async (req, res, next) => {
  try {
    const profile =
      await professionalProfileService.rejectProfessionalProfile(
        req.params.id,
        req.user.id,
        req.body.reason
      );

    res.status(200).json({
      success: true,
      message: "Professional profile rejected successfully",
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};