import express from "express"
import { addActorToMovie, addDirectorToMovie, assignRoleToUser, createMovie, createTrailer, deleteMovie, deleteUser, getAllUsers, getDashBoard, getUserRoles, updateMovie } from "../controllers/admin.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import authorize from "../middlewares/checkRoles.middleware.js";
import ROLES from "../lib/userRoles.js";

const router = express.Router();


router.get("/dashboard", getDashBoard)
router.post("/movies", createMovie);
router.patch("/movies/:id", updateMovie);
router.delete("/movies/:id", deleteMovie);
router.post('movies/:movieId/trailer', createTrailer);
router.post('/:movieId/actor', addActorToMovie);
router.post('/:id/director', addDirectorToMovie);
router.get('/users', getAllUsers);
router.get('/roles', getUserRoles);
router.delete('/users/:id', deleteUser);
router.patch('/users/:userId/roles', authenticate, authorize(ROLES.USER), assignRoleToUser)
export default router;