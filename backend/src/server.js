import express from "express";
import dotenv from "dotenv";
dotenv.config();
import "./config/env.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import connectDB from "./config/db.js";
import errorMiddleware from "./middleware/error.middleware.js";

import userRoutes from "./modules/user/user.routes.js";
import professionalProfileRoutes from "./modules/professional-profile/profession.routes.js";
import organisationRoutes from "./modules/organisation/organisation.routes.js";
import jobRoutes from "./modules/job/job.routes.js"
import applicationRoutes from "./modules/application/application.routes.js"
import adminRoutes from "./modules/admin/admin.routes.js"

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
}));


app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

//API Routes
app.use('/api/auth', userRoutes);
app.use('/api/professionalprofile', professionalProfileRoutes);
app.use('/api/organisation', organisationRoutes);
app.use('/api/jobs', jobRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/admin', adminRoutes)

// 404 handler for undefined routes
app.use((req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

// Global error handler
app.use(errorMiddleware);



const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer();
