import jwt from "jsonwebtoken";
import AppError from "../utils/AppError.js";

const authenticateOrganisation = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      throw new AppError("Authentication required", 401);
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_ACCESS_SECRET
    );

    if (
      decoded.accountType !== "organisation" ||
      !decoded.organisationId
    ) {
      throw new AppError(
        "Invalid organisation credentials",
        401
      );
    }

    req.organisation = {
      id: decoded.organisationId,
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError"
    ) {
      return next(
        new AppError("Invalid or expired token", 401)
      );
    }

    next(error);
  }
};

export default authenticateOrganisation;
