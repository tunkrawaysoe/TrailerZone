import express from "express";
import {
    logIn,
    logOut,
    refresh,
    register
} from "../controllers/auth.controller.js";

import {
    loginLimiter,
    refreshLimiter,
    registerLimiter
} from "../middlewares/rateLimit.middleware.js";


const router = express.Router();

router.post('/register', registerLimiter, register);
router.post('/login', loginLimiter, logIn);
router.post('/logout', logOut);
router.post('/refresh', refreshLimiter, refresh)

export default router;