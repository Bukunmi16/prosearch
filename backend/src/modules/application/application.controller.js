import * as applicationService from "./application.service.js";

export const createApplication = async (req, res, next) => {
  try {

    const application = await applicationService.createApplication(
      req.user.id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      data: application,
    }); 
  } catch (error) {
    next(error);
  }
};


export const getMyApplications = async (req, res, next) => {
  try {
    const applications = await applicationService.getMyApplications(
      req.user.id
    );

    res.status(200).json({
      success: true,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};


export const getOrganisationApplications = async (req, res, next) => {
  try {
    const applications =
      await applicationService.getOrganisationApplications(
        req.organisation.id,
        req.query
      );

    res.status(200).json({
      success: true,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};


export const getOrganisationApplicationById = async (req, res, next) => {
  try {
    const application =
      await applicationService.getOrganisationApplicationById(
        req.params.id,
        req.organisation.id
      );

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    next(error);
  }
};


export const updateApplicationStatus = async (req, res, next) => {
  try {
    const application = await applicationService.updateApplicationStatus(
      req.params.id,
      req.organisation.id,
      req.body.status
    );

    res.status(200).json({
      success: true,
      message: "Application status updated successfully",
      data: application,
    });
  } catch (error) {
    next(error);
  }
};
