import bcrypt from "bcryptjs";
import crypto from 'crypto'
import jwt from "jsonwebtoken";
import cloudinary from "../../config/cloudinary.js";
import Organisation from "./organisation.model.js";
import uploadToCloudinary from "../../utils/uploadToCloudinary.js";
import AppError from "../../utils/AppError.js";
import mongoose from "mongoose";


const hashToken = (token) => {
  return crypto
    .createHash("sha256")
    .update(token)
    .digest("hex");
};

const generateTokens = (organisationId) => {
  const payload = {
    organisationId: organisationId.toString(),
    accountType: "organisation",
  };

  const accessToken = jwt.sign(
    {
      ...payload,
      type: "access",
    },
    process.env.JWT_ACCESS_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
    }
  );

  const refreshToken = jwt.sign(
    {
      ...payload,
      type: "refresh",
      jti: crypto.randomUUID(),
    },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || "7d",
    }
  );

  return {
    accessToken,
    refreshToken,
  };
};

const saveRefreshToken = async (organisation, refreshToken) => {
  organisation.refreshTokenHash = hashToken(refreshToken);
  await organisation.save();
};

export const getPublicOrganisations = async ({
  search,
  page = 1,
  limit = 10,
}) => {
  const filter = {
    isActive: true,
    verificationStatus: "verified",
  };

  if (search) {
    const searchRegex = new RegExp(search, "i");

    filter.$or = [
      { organisationName: searchRegex },
      { organisationType: searchRegex },
      { city: searchRegex },
      { state: searchRegex },
    ];
  }

  const skip = (page - 1) * limit;

  const [organisations, total] = await Promise.all([
    Organisation.find(filter)
      .select(
        "organisationName organisationType otherOrganisationType description address city state country website profilePicture coverImage"
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Organisation.countDocuments(filter),
  ]);

  return {
    organisations,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getPublicOrganisationById = async (organisationId) => {
  if (!mongoose.Types.ObjectId.isValid(organisationId)) {
    throw new AppError("Invalid organisation ID", 400);
  }

  const organisation = await Organisation.findOne({
    _id: organisationId,
    isActive: true,
    verificationStatus: "verified",
  })
    .select(
      "organisationName organisationType otherOrganisationType description address city state country website profilePicture coverImage"
    )
    .lean();

  if (!organisation) {
    throw new AppError("Organisation not found", 404);
  }

  return organisation;
};

export const refreshOrganisationTokens = async (token) => {
  if (!token) {
    throw new AppError("Refresh token required", 401);
  }

  let decoded;

  try {
    decoded = jwt.verify(
      token,
      process.env.JWT_REFRESH_SECRET
    );
  } catch (error) {
    throw new AppError("Invalid or expired refresh token", 401);
  }

  if (
    decoded.type !== "refresh" ||
    decoded.accountType !== "organisation" ||
    !decoded.organisationId
  ) {
    throw new AppError("Invalid refresh token", 401);
  }

  const oldTokenHash = hashToken(token);

  const organisation = await Organisation.findOne({
    _id: decoded.organisationId,
    refreshTokenHash: oldTokenHash,
  }).select("+refreshTokenHash");

  if (!organisation) {
    throw new AppError(
      "Refresh token is invalid or has already been used",
      401
    );
  }

  if (!organisation.isActive) {
    throw new AppError(
      "This organisation account has been deactivated",
      403
    );
  }

  const tokens = generateTokens(organisation._id);

  // Atomically replace the old refresh token hash.
  const result = await Organisation.updateOne(
    {
      _id: organisation._id,
      refreshTokenHash: oldTokenHash,
    },
    {
      $set: {
        refreshTokenHash: hashToken(tokens.refreshToken),
      },
    }
  );

  if (result.modifiedCount !== 1) {
    throw new AppError(
      "Refresh token has already been used",
      401
    );
  }

  return {
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
};


const getSafeOrganisation = (organisation) => {
  const data = organisation.toObject();
  delete data.password;
  return data;
};

const uploadImage = async (file, folder) => {
  return uploadToCloudinary(file, {
    folder,
    resourceType: "image",
    deliveryType: "upload",
  });
};

const deleteImage = async (image) => {
  if (!image?.publicId) return;

  try {
    await cloudinary.uploader.destroy(image.publicId, {
      resource_type: "image",
      type: "upload",
      invalidate: true,
    });
  } catch (error) {
    console.error("Cloudinary image cleanup failed:", error);
  }
};

export const registerOrganisation = async (body, files) => {
  const existingOrganisation = await Organisation.findOne({
    email: body.email,
  });

  if (existingOrganisation) {
    throw new AppError(
      "An organisation with this email already exists",
      409
    );
  }

  const password = await bcrypt.hash(body.password, 12);

  const uploadedImages = [];

  try {
    let profilePicture = {};
    let coverImage = {};

    if (files?.profilePicture?.[0]) {
      profilePicture = await uploadImage(
        files.profilePicture[0],
        "healthcare-platform/organisations/profile-pictures"
      );

      uploadedImages.push(profilePicture);
    }

    if (files?.coverImage?.[0]) {
      coverImage = await uploadImage(
        files.coverImage[0],
        "healthcare-platform/organisations/cover-images"
      );

      uploadedImages.push(coverImage);
    }

const organisation = await Organisation.create({
  ...body,
  password,
  profilePicture: {
    url: profilePicture.url || null,
    publicId: profilePicture.publicId || null,
  },
  coverImage: {
    url: coverImage.url || null,
    publicId: coverImage.publicId || null,
  },
});

const tokens = generateTokens(organisation._id);

await saveRefreshToken(organisation, tokens.refreshToken);

return {
  organisation: getSafeOrganisation(organisation),
  accessToken: tokens.accessToken,
  refreshToken: tokens.refreshToken,
}   
  } catch (error) {
    await Promise.all(
      uploadedImages.map(deleteImage)
    );

    throw error;
  }
};

export const loginOrganisation = async (email, password) => {
  const organisation = await Organisation.findOne({
    email: email.toLowerCase(),
  }).select("+password");

  if (!organisation) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!organisation.isActive) {
    throw new AppError(
      "This organisation account has been deactivated",
      403
    );
  }

  const passwordMatches = await bcrypt.compare(
    password,
    organisation.password
  );

  if (!passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }
  const tokens = generateTokens(organisation._id);

  await saveRefreshToken(organisation, tokens.refreshToken);

  return {
    organisation: getSafeOrganisation(organisation),
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
};


export const getMyOrganisation = async (organisationId) => {
  const organisation = await Organisation.findById(organisationId);

  if (!organisation) {
    throw new AppError("Organisation not found", 404);
  }

  return getSafeOrganisation(organisation);
};

export const updateOrganisation = async (
  organisationId,
  updateData,
  files
) => {
  const organisation = await Organisation.findById(organisationId);

  if (!organisation) {
    throw new AppError("Organisation not found", 404);
  }

  const uploadedImages = [];
  const oldImages = [];

  try {
    if (files?.profilePicture?.[0]) {
      const newImage = await uploadImage(
        files.profilePicture[0],
        "healthcare-platform/organisations/profile-pictures"
      );

      uploadedImages.push(newImage);

      if (organisation.profilePicture?.publicId) {
        oldImages.push(organisation.profilePicture);
      }

      organisation.profilePicture = {
        url: newImage.url,
        publicId: newImage.publicId,
      };
    }

    if (files?.coverImage?.[0]) {
      const newImage = await uploadImage(
        files.coverImage[0],
        "healthcare-platform/organisations/cover-images"
      );

      uploadedImages.push(newImage);

      if (organisation.coverImage?.publicId) {
        oldImages.push(organisation.coverImage);
      }

      organisation.coverImage = {
        url: newImage.url,
        publicId: newImage.publicId,
      };
    }

    Object.assign(organisation, updateData);

    await organisation.save();

    // Delete replaced images only after the database save succeeds.
    await Promise.all(oldImages.map(deleteImage));

    return getSafeOrganisation(organisation);
  } catch (error) {
    await Promise.all(
      uploadedImages.map(deleteImage)
    );

    throw error;
  }
};

export const logoutOrganisation = async (token) => {
  if (!token) return;

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_REFRESH_SECRET
    );

    if (
      decoded.type !== "refresh" ||
      decoded.accountType !== "organisation" ||
      !decoded.organisationId
    ) {
      return;
    }

    await Organisation.updateOne(
      {
        _id: decoded.organisationId,
        refreshTokenHash: hashToken(token),
      },
      {
        $set: {
          refreshTokenHash: null,
        },
      }
    );
  } catch (error) {
    // An invalid or expired refresh token cannot be used.
    // The controller will still clear the cookie.
  }
};


// Verify organisation
export const verifyOrganisation = async (
  organisationId,
  adminId
) => {
  if (!mongoose.Types.ObjectId.isValid(organisationId)) {
    throw new AppError("Invalid organisation ID", 400);
  }

  const organisation = await Organisation.findById(organisationId);

  if (!organisation) {
    throw new AppError("Organisation not found", 404);
  }

  organisation.verificationStatus = "verified";
  organisation.rejectionReason = null;
  organisation.reviewedBy = adminId;
  organisation.reviewedAt = new Date();

  await organisation.save();

  return organisation;
};


// Reject organisation
export const rejectOrganisation = async (
  organisationId,
  adminId,
  reason
) => {
  if (!mongoose.Types.ObjectId.isValid(organisationId)) {
    throw new AppError("Invalid organisation ID", 400);
  }

  if (!reason || !reason.trim()) {
    throw new AppError("A rejection reason is required", 400);
  }

  const organisation = await Organisation.findById(organisationId);

  if (!organisation) {
    throw new AppError("Organisation not found", 404);
  }

  organisation.verificationStatus = "rejected";
  organisation.rejectionReason = reason.trim();
  organisation.reviewedBy = adminId;
  organisation.reviewedAt = new Date();

  await organisation.save();

  return organisation;
};


// Activate organisation
export const activateOrganisation = async (organisationId) => {
  if (!mongoose.Types.ObjectId.isValid(organisationId)) {
    throw new AppError("Invalid organisation ID", 400);
  }

  const organisation = await Organisation.findById(organisationId);

  if (!organisation) {
    throw new AppError("Organisation not found", 404);
  }

  if (organisation.isActive) {
    throw new AppError("Organisation is already active", 400);
  }

  organisation.isActive = true;
  organisation.deactivationReason = null;
  organisation.deactivatedBy = null;
  organisation.deactivatedAt = null;

  await organisation.save();

  return organisation;
};


// Deactivate organisation
export const deactivateOrganisation = async (
  organisationId,
  adminId,
  reason
) => {
  if (!mongoose.Types.ObjectId.isValid(organisationId)) {
    throw new AppError("Invalid organisation ID", 400);
  }

  if (!reason || !reason.trim()) {
    throw new AppError("A deactivation reason is required", 400);
  }

  const organisation = await Organisation.findById(organisationId);

  if (!organisation) {
    throw new AppError("Organisation not found", 404);
  }

  if (!organisation.isActive) {
    throw new AppError("Organisation is already inactive", 400);
  }

  organisation.isActive = false;
  organisation.deactivationReason = reason.trim();
  organisation.deactivatedBy = adminId;
  organisation.deactivatedAt = new Date();

  await organisation.save();

  return organisation;
};