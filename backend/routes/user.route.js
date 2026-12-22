import express from "express";
import { getProfile, updateProfile } from "../controllers/users.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
const router = express.Router();

router.use(authenticate);
router.get('/me', getProfile);
router.patch('/me', updateProfile)

export default router;