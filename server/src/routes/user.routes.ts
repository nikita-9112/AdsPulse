import { Router } from "express";
import { registerUser,   loginUserController, demoLoginController,   getMyProfile,   logoutUser,} from "../controllers/user.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createUserSchema, loginUserSchema, } from "../validators/user.validator.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authLimiter } from "../middlewares/rate-limit.middleware.js";

const router = Router();

// Get all users
// router.get("/", getUsers);

// Register a new user
router.post("/", authLimiter, validate(createUserSchema), registerUser);

// Login existing user
router.post("/login", authLimiter, validate(loginUserSchema), loginUserController);

// Login with demo account
router.post("/demo-login", authLimiter, demoLoginController);

// Get logged-in user's profile
router.get("/me", authenticate, getMyProfile);

router.post("/logout", authenticate, logoutUser);

export default router;