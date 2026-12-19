import mongoose from "mongoose";
import AppError from "../../utils/AppError.js";

import User from "../user/user.model.js";
import ProfessionalProfile from "../professional-profile/profession.model.js";
import Organisation from "../organisation/organisation.model.js";
import Job from "../job/job.model.js";

// Escape special characters before using user input in regex searches.
const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Reusable pagination response.
const getPagination = (total, page, limit) => ({
  total,
  page,
  limit,
  totalPages: Math.ceil(total / limit),
});

// Validate MongoDB IDs.
const validateId = (id, label) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError(`Invalid ${label} ID`, 400);
  }
};

// 1. DASHBOARD STATISTICS
export const getDashboardStats = async () => {
  const professionalUserIds = await ProfessionalProfile.distinct("user");

  const [
    totalUsers,
    totalAdmins,
    usersWithProfiles,
    totalProfessionalProfiles,
    pendingProfiles,
    verifiedProfiles,
    rejectedProfiles,
    totalOrganisations,
    pendingOrganisations,
    verifiedOrganisations,
    rejectedOrganisations,
    activeOrganisations,
    inactiveOrganisations,
    totalJobs,
    openJobs,
    closedJobs,
  ] = await Promise.all([
    User.countDocuments({ role: "user" }),
    User.countDocuments({ role: "admin" }),
    User.countDocuments({
      role: "user",
      _id: { $in: professionalUserIds },
    }),
    ProfessionalProfile.countDocuments(),
    ProfessionalProfile.countDocuments({ verificationStatus: "pending" }),
    ProfessionalProfile.countDocuments({ verificationStatus: "verified" }),
    ProfessionalProfile.countDocuments({ verificationStatus: "rejected" }),
    Organisation.countDocuments(),
    Organisation.countDocuments({ verificationStatus: "pending" }),
    Organisation.countDocuments({ verificationStatus: "verified" }),
    Organisation.countDocuments({ verificationStatus: "rejected" }),
    Organisation.countDocuments({ isActive: true }),
    Organisation.countDocuments({ isActive: false }),
    Job.countDocuments(),
    Job.countDocuments({ status: "open" }),
    Job.countDocuments({ status: "closed" }),
  ]);

  return {
    users: {
      total: totalUsers,
      admins: totalAdmins,
      withProfessionalProfiles: usersWithProfiles,
      withoutProfessionalProfiles: totalUsers - usersWithProfiles,
    },

    professionalProfiles: {
      total: totalProfessionalProfiles,
      pending: pendingProfiles,
      verified: verifiedProfiles,
      rejected: rejectedProfiles,
    },

    organisations: {
      total: totalOrganisations,
      pending: pendingOrganisations,
      verified: verifiedOrganisations,
      rejected: rejectedOrganisations,
      active: activeOrganisations,
      inactive: inactiveOrganisations,
    },

    jobs: {
      total: totalJobs,
      open: openJobs,
      closed: closedJobs,
    },
  };
};

// 2. GET ALL USERS
export const getAllUsers = async ({
  search,
  role,
  isActive,
  page = 1,
  limit = 10,
}) => {
  const filter = {};

  if (role) filter.role = role;
  if (isActive !== undefined) filter.isActive = isActive === "true";

  if (search) {
    const searchRegex = new RegExp(escapeRegex(search), "i");

    filter.$or = [
      { firstName: searchRegex },
      { lastName: searchRegex },
      { email: searchRegex },
    ];
  }

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find(filter)
      .select(
        "firstName lastName profilePicture.url email role isActive isEmailVerified deactivationReason createdAt"
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: getPagination(total, page, limit),
  };
};

// 3. GET SINGLE USER
export const getUserById = async (userId) => {
  validateId(userId, "user");

  const user = await User.findById(userId)
    .select(
      "firstName lastName profilePicture email role isActive isEmailVerified deactivationReason deactivatedBy deactivatedAt createdAt updatedAt"
    )
    .populate("deactivatedBy", "firstName lastName")
    .lean();

  if (!user) throw new AppError("User not found", 404);

  const professionalProfile = await ProfessionalProfile.findOne({
    user: userId,
  })
    .select(
      "profilePicture profession specialization phone location bio qualifications experience licenseNumber verificationStatus rejectionReason reviewedBy reviewedAt createdAt updatedAt"
    )
    .populate("reviewedBy", "firstName lastName")
    .lean();

  return {
    user,
    professionalProfile,
  };
};

// 4. GET ALL ORGANISATIONS
export const getAllOrganisations = async ({
  search,
  verificationStatus,
  isActive,
  organisationType,
  page = 1,
  limit = 10,
}) => {
  const filter = {};

  if (verificationStatus) filter.verificationStatus = verificationStatus;
  if (isActive !== undefined) filter.isActive = isActive === "true";
  if (organisationType) filter.organisationType = organisationType;

  if (search) {
    const searchRegex = new RegExp(escapeRegex(search), "i");

    filter.$or = [
      { organisationName: searchRegex },
      { organisationType: searchRegex },
      { city: searchRegex },
      { state: searchRegex },
      { email: searchRegex },
    ];
  }

  const skip = (page - 1) * limit;

  const [organisations, total] = await Promise.all([
    Organisation.find(filter)
      .select(
        "organisationName organisationType otherOrganisationType email phone description address city state country website profilePicture.url coverImage.url verificationStatus isActive rejectionReason deactivationReason createdAt"
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Organisation.countDocuments(filter),
  ]);

  return {
    organisations,
    pagination: getPagination(total, page, limit),
  };
};

// 5. GET SINGLE ORGANISATION
export const getOrganisationById = async (organisationId) => {
  validateId(organisationId, "organisation");

  const organisation = await Organisation.findById(organisationId)
    .select(
      "organisationName organisationType otherOrganisationType email phone description address city state country website profilePicture coverImage verificationStatus isActive rejectionReason reviewedBy reviewedAt deactivationReason deactivatedBy deactivatedAt createdAt updatedAt"
    )
    .populate("reviewedBy", "firstName lastName")
    .populate("deactivatedBy", "firstName lastName")
    .lean();

  if (!organisation) {
    throw new AppError("Organisation not found", 404);
  }

  return organisation;
};

// 6. GET ALL JOBS
export const getAllJobs = async ({
  search,
  status,
  page = 1,
  limit = 10,
}) => {
  const filter = {};

  if (status) filter.status = status;

  if (search) {
    const searchRegex = new RegExp(escapeRegex(search), "i");

    filter.$or = [
      { title: searchRegex },
      { department: searchRegex },
      { location: searchRegex },
      { description: searchRegex },
    ];
  }

  const skip = (page - 1) * limit;

  const [jobs, total] = await Promise.all([
    Job.find(filter)
      .populate(
        "organisation",
        "organisationName organisationType profilePicture.url"
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Job.countDocuments(filter),
  ]);

  return {
    jobs,
    pagination: getPagination(total, page, limit),
  };
};

// 7. GET SINGLE JOB
export const getJobById = async (jobId) => {
  validateId(jobId, "job");

  const job = await Job.findById(jobId)
    .populate(
      "organisation",
      "organisationName organisationType email phone address city state country"
    )
    .lean();

  if (!job) throw new AppError("Job not found", 404);

  return job;
};

// 8. CLOSE JOB LISTING
export const closeJobListing = async (jobId, adminId, reason) => {
  validateId(jobId, "job");

  if (!reason || !reason.trim()) {
    throw new AppError("A moderation reason is required", 400);
  }

  const job = await Job.findById(jobId);

  if (!job) throw new AppError("Job not found", 404);

  if (job.status === "closed") {
    throw new AppError("This job listing is already closed", 400);
  }

  job.status = "closed";
  job.moderationReason = reason.trim();
  job.moderatedBy = adminId;
  job.moderatedAt = new Date();

  await job.save();

  return job;
};

export const getAllProfessionalProfiles = async ({
  search,
  verificationStatus,
  page = 1,
  limit = 10,
}) => {
  const filter = {};

  if (verificationStatus) {
    filter.verificationStatus = verificationStatus;
  }

  if (search) {
    const searchRegex = new RegExp(escapeRegex(search), "i");

    filter.$or = [
      { profession: searchRegex },
      { specialization: searchRegex },
      { location: searchRegex },
    ];
  }

  const skip = (page - 1) * limit;

  const [profiles, total] = await Promise.all([
    ProfessionalProfile.find(filter)
      .populate(
        "user",
        "firstName lastName email profilePicture isActive"
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    ProfessionalProfile.countDocuments(filter),
  ]);

  return {
    profiles,
    pagination: getPagination(total, page, limit),
  };
};

export const getProfessionalProfileById = async (profileId) => {
  validateId(profileId, "professional profile");

  const profile = await ProfessionalProfile.findById(profileId)
    .populate(
      "user",
      "firstName lastName email profilePicture isActive"
    )
    .populate("reviewedBy", "firstName lastName")
    .lean();

  if (!profile) {
    throw new AppError("Professional profile not found", 404);
  }

  return profile;
};