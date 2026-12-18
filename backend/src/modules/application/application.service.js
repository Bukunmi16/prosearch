
import mongoose from "mongoose";
import Application from "./application.model.js";
import Job from "../job/job.model.js";
import ProfessionalProfile from "../professional-profile/profession.model.js";
import AppError from "../../utils/AppError.js";

export const createApplication = async (userId, applicationData) => {
  const { job, coverLetter } = applicationData;
  
  // Confirm that the user has a professional profile.
  const profile = await ProfessionalProfile.findOne({ user: userId });

  if (!profile) {
    throw new AppError(
      "You must create your professional profile before applying for a job",
      403
    );
  }

  // Confirm that the job exists, is open, and has not expired.
  const jobData = await Job.findOne({
    _id: job,
    status: "open",
    applicationDeadline: { $gt: new Date() },
  });


  if (!jobData) {
    throw new AppError(
      "This job is unavailable or its application deadline has passed",
      404
    );
  }

  try {
    const application = await Application.create({
      user: userId,
      professionalProfile: profile._id,
      job: jobData._id,
      organisation: jobData.organisation,
      coverLetter,
    });

    return application;

  } catch (error) {
    // Handles duplicate applications, including simultaneous requests.
    if (error.code === 11000) {
      throw new AppError("You have already applied for this job", 409);
    }

    throw error;
  }
};


export const getMyApplications = async (userId) => {
  return Application.find({ user: userId })
    .populate("job", "title department location employmentType workplaceType status applicationDeadline")
    .populate("organisation", "organisationName organisationType profilePicture")
    .sort({ createdAt: -1 });
};


export const getOrganisationApplications = async (
  organisationId,
  filters = {}
) => {
  const query = { organisation: organisationId };

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.jobId) {
    if (!mongoose.Types.ObjectId.isValid(filters.jobId)) {
      throw new AppError("Invalid job ID", 400);
    }

    query.job = filters.jobId;
  }

  return Application.find(query)
    .populate("user", "email")
    .populate("professionalProfile", "profession specialization")
    .populate({
      path: "job",
      select: "title department location employmentType",
    })
    .sort({ createdAt: -1 });
};


export const getOrganisationApplicationById = async (
  applicationId,
  organisationId
) => {
  const application = await Application.findOne({
    _id: applicationId,
    organisation: organisationId,
  })
    .populate("user", "email")
    .populate("professionalProfile", "profession specialization")
    .populate("job", "title department location employmentType")
    .populate("organisation", "organisationName organisationType");

  if (!application) {
    throw new AppError("Application not found", 404);
  }

  return application;
};


export const updateApplicationStatus = async (
  applicationId,
  organisationId,
  status
) => {
  const application = await Application.findOne({
    _id: applicationId,
    organisation: organisationId,
  });

  if (!application) {
    throw new AppError("Application not found", 404);
  }

  application.status = status;
  await application.save();

  return application;
};
