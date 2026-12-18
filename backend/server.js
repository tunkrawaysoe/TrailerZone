import dotenv from "dotenv";
import express from "express";
import http from 'http';
import cors from 'cors';
import cookieParser from "cookie-parser";
import authRoutes from './routes/auth.route.js'
import userRoutes from './routes/user.route.js'
import movieRoutes from './routes/movie.route.js'
import watchlistRoutes from './routes/watchlist.route.js'
import trailerRoutes from './routes/trailer.route.js'
import actorRoutes from './routes/actors.route.js'
import directorRoutes from './routes/directors.route.js'
import adminRoutes from './routes/admin.route.js'
import genreRoutes from './routes/genre.route.js'
import reviewRoutes from './routes/reviews.route.js'
import { socketAuth } from "./middlewares/socketAuth.middleware.js";
import { socketServer } from "./lib/socket.js";
import ROLES from "./lib/userRoles.js";

dotenv.config();

const app = express();
const httpServer = http.createServer(app);

app.use(cookieParser());
app.use(express.json());

const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5500",
];

app.use(
    cors({
        origin(origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(new Error("Not allowed by CORS"));
        },
        credentials: true,
    })
);

const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.status(200).json({
        message: "This is auth server"
    })
})

app.use('/users', userRoutes);
app.use('/auth', authRoutes);
app.use('/movies', movieRoutes);
app.use('/watchlist', watchlistRoutes);
app.use('/trailer', trailerRoutes);
app.use('/actors', actorRoutes);
app.use('/directors', directorRoutes);
app.use('/genres', genreRoutes)
app.use('/admin', adminRoutes)
app.use('/reviews', reviewRoutes)

const io = socketServer(httpServer);

io.use(socketAuth);

io.on("connection", (socket) => {
    console.log("Socket connected:", socket.user);
    if (socket.user.roles.includes(ROLES.ADMIN)) {
        socket.join("admins");
        console.log(`User ${socket.user.id} joined admins room`);
    }
    socket.on("disconnect", () => {
        console.log("Socket disconnected:", socket.id);
    });
});

httpServer.listen(PORT, () => {
    console.log("Server is running at", PORT);
})
