import express from "express"
import {
    addActorToMovie,
    addDirectorToMovie,
    assignRoleToUser,
    createMovie,
    createTrailer,
    deleteMovie,
    deleteUser,
    getAllUsers,
    getDashBoard,
    getUserRoles,
    updateMovie
} from "../controllers/admin.controller.js";

import { authenticate } from "../middlewares/auth.middleware.js";
import authorize from "../middlewares/checkRoles.middleware.js";
import ROLES from "../lib/userRoles.js";

const router = express.Router();

router.use(authenticate, authorize(ROLES.ADMIN));

router.get("/dashboard", getDashBoard);
router.post("/movies", createMovie);
router.patch("/movies/:movieId", updateMovie);
router.delete("/movies/:movieId", deleteMovie);
router.post('/movies/:movieId/trailer', createTrailer);
router.post('/:movieId/actor', addActorToMovie);
router.post('/:movieId/director', addDirectorToMovie);
router.get('/users', getAllUsers);
router.get('/roles', getUserRoles);
router.delete('/users/:userId', deleteUser);
router.patch('/users/:userId/roles', assignRoleToUser)
export default router;