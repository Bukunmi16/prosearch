import mongoose from "mongoose";
import Job from "./job.model.js";
import AppError from "../../utils/AppError.js";

const populateOrganisation = {
  path: "organisation",
  select: "organisationName organisationType profilePicture city state country",
};

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Create a job
export const createJob = async (organisationId, jobData) => {
  const job = await Job.create({
    ...jobData,
    organisation: organisationId,
  });

  return job;
};

// Get all publicly available jobs
export const getJobs = async (query) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(
    Math.max(Number(query.limit) || 10, 1),
    50
  );

  const filter = {
    status: "open",
    applicationDeadline: { $gt: new Date() },
  };

  if (query.employmentType) {
    filter.employmentType = query.employmentType;
  }

  if (query.workplaceType) {
    filter.workplaceType = query.workplaceType;
  }

  if (query.location) {
    filter.location = {
      $regex: escapeRegex(query.location),
      $options: "i",
    };
  }

  if (query.search) {
    const search = escapeRegex(query.search);

    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { department: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const [jobs, total] = await Promise.all([
    Job.find(filter)
      .populate(populateOrganisation)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Job.countDocuments(filter),
  ]);

  return {
    jobs,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get a single publicly available job
export const getJobById = async (jobId) => {
  if (!mongoose.Types.ObjectId.isValid(jobId)) {
    throw new AppError("Invalid job ID", 400);
  }

  const job = await Job.findOne({
    _id: jobId,
    status: "open",
    applicationDeadline: { $gt: new Date() },
  }).populate(populateOrganisation);

  if (!job) {
    throw new AppError("Job not found or no longer available", 404);
  }

  return job;
};

// Get all jobs belonging to an organisation
export const getOrganisationJobs = async (organisationId) => {
  return Job.find({
    organisation: organisationId,
  }).sort({ createdAt: -1 });
};

// Update a job
export const updateJob = async (
  jobId,
  organisationId,
  updateData
) => {
  if (!mongoose.Types.ObjectId.isValid(jobId)) {
    throw new AppError("Invalid job ID", 400);
  }

  const job = await Job.findOne({
    _id: jobId,
    organisation: organisationId,
  });

  if (!job) {
    throw new AppError(
      "Job not found or you are not authorised to update it",
      404
    );
  }

  if (job.status === "closed") {
    throw new AppError("This job is already closed", 400);
  }

  Object.assign(job, updateData);

  await job.save();

  return job;
};

// Close a job
export const closeJob = async (jobId, organisationId) => {
  if (!mongoose.Types.ObjectId.isValid(jobId)) {
    throw new AppError("Invalid job ID", 400);
  }

  const job = await Job.findOne({
    _id: jobId,
    organisation: organisationId,
  });

  if (!job) {
    throw new AppError(
      "Job not found or you are not authorised to close it",
      404
    );
  }
  
  if (job.status === "closed") {
    throw new AppError("This job is already closed", 400);
  }

  job.status = "closed";

  await job.save();

  return job;
};
