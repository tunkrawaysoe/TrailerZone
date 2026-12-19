import prisma from "../lib/prisma.js";

export const ownsReview = async (req, res, next) => {
    const userId = req.user.id;
    const reviewId = Number(req.params.id);

    if (!Number.isInteger(reviewId) || reviewId <= 0) {
        return res.status(400).json({
            message: "Invalid review id"
        });
    }

    try {
        const review = await prisma.review.findFirst({
            where: {
                id: reviewId,
                userId: userId
            },
            select: {
                id: true
            }
        });

        if (!review) {
            return res.status(404).json({
                message: "Review not found or you don't own this review"
            });
        }

        next();

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Something went wrong"
        });
    }
};