
import rateLimit from "express-rate-limit";

const createRateLimitMessage = (action) => {
    return (req, res) => {
        const resetTime = req.rateLimit.resetTime;
        const remainingMs = resetTime
            ? Math.max(0, resetTime.getTime() - Date.now())
            : 0;

        const remainingMinutes = Math.ceil(remainingMs / 60000);
        const hours = Math.floor(remainingMinutes / 60);
        const minutes = remainingMinutes % 60;

        let timeMessage = "";

        if (hours > 0) {
            timeMessage += `${hours} hour${hours > 1 ? "s" : ""}`;
        }

        if (minutes > 0) {
            timeMessage += `${hours > 0 ? " and " : ""}${minutes} minute${minutes > 1 ? "s" : ""}`;
        }

        return res.status(429).json({
            message: `Too many ${action} attempts. Please try again after ${timeMessage || "a moment"}.`
        });
    };
};

export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    handler: createRateLimitMessage("login")
});

export const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    handler: createRateLimitMessage("registration")
});

export const refreshLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    handler: createRateLimitMessage("refresh")
});
