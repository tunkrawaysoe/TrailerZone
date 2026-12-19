
import prisma from "../lib/prisma.js";
import jwt from "jsonwebtoken";
import ROLES from "../lib/userRoles.js";
import bcrypt from "bcrypt";

const JWT_SECRET = process.env.JWT_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000
};

const clearRefreshCookie = (res) => {
    res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/"
    });
};

// REGISTER
export const register = async (req, res) => {
    const { name, username, email, phoneNumber, password } = req.body;

    if (!name || !username || !email || !phoneNumber || !password) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    try {
        const foundUser = await prisma.user.findUnique({
            where: { email }
        });

        if (foundUser) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        const defaultRole = await prisma.role.findUnique({
            where: {
                code: ROLES.USER
            }
        });

        if (!defaultRole) {
            return res.status(500).json({
                message: "Default role not configured"
            });
        }

        const hashPassword = await bcrypt.hash(password, 12);

        const newUser = await prisma.user.create({
            data: {
                name,
                username,
                email,
                phoneNumber,
                password: hashPassword,
                userRoles: {
                    create: {
                        roleId: defaultRole.id
                    }
                }
            }
        });

        const { password: hidden, ...safe } = newUser;

        return res.status(201).json({
            message: "User created successfully",
            user: safe
        });

    } catch (error) {
        console.error(error);

        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Email, username, or phone number already exists"
            });
        }

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

// LOGIN
export const logIn = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    try {
        const foundUser = await prisma.user.findUnique({
            where: { email },
            select: {
                id: true,
                name: true,
                username: true,
                email: true,
                phoneNumber: true,
                profilePicture: true,
                createdAt: true,
                password: true,
                userRoles: {
                    select: {
                        role: {
                            select: {
                                name: true,
                                code: true
                            }
                        }
                    }
                }
            }
        });

        if (!foundUser) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            foundUser.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const roles = foundUser.userRoles.map(
            userRole => userRole.role.code
        );

        const { password: hidden, userRoles, ...rest } = foundUser;

        const accessToken = jwt.sign(
            {
                id: foundUser.id,
                email: foundUser.email,
                roles
            },
            JWT_SECRET,
            {
                expiresIn: "10m"
            }
        );

        const refreshToken = jwt.sign(
            {
                id: foundUser.id,
                email: foundUser.email,
                roles
            },
            REFRESH_SECRET,
            {
                expiresIn: "7d"
            }
        );

        await prisma.refreshToken.create({
            data: {
                token: refreshToken,
                userId: foundUser.id,
                expiresAt: new Date(
                    Date.now() + 7 * 24 * 60 * 60 * 1000
                )
            }
        });

        res.cookie("refreshToken", refreshToken, cookieOptions);

        return res.status(200).json({
            message: "Login successful",
            user: {
                ...rest,
                roles: userRoles.map(
                    userRole => userRole.role
                )
            },
            accessToken
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

// LOGOUT
export const logOut = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    try {
        if (refreshToken) {
            await prisma.refreshToken.deleteMany({
                where: { token: refreshToken }
            });
        }

        clearRefreshCookie(res);

        return res.status(200).json({
            message: "Logout successful"
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};

// REFRESH
export const refresh = async (req, res) => {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
        return res.status(401).json({
            message: "No refresh token"
        });
    }

    try {
        const storedToken = await prisma.refreshToken.findUnique({
            where: {
                token: refreshToken
            },
            select: {
                expiresAt: true,
                user: {
                    select: {
                        id: true,
                        name: true,
                        username: true,
                        email: true,
                        phoneNumber: true,
                        profilePicture: true,
                        userRoles: {
                            select: {
                                role: {
                                    select: {
                                        name: true,
                                        code: true
                                    }
                                }
                            }
                        }
                    }
                }
            }
        });

        if (!storedToken) {
            clearRefreshCookie(res);

            return res.status(401).json({
                message: "Refresh token not recognized"
            });
        }

        if (storedToken.expiresAt <= new Date()) {
            await prisma.refreshToken.deleteMany({
                where: { token: refreshToken }
            });

            clearRefreshCookie(res);

            return res.status(401).json({
                message: "Refresh token expired"
            });
        }

        let decoded;

        try {
            decoded = jwt.verify(refreshToken, REFRESH_SECRET);
        } catch (err) {
            if (err.name === "TokenExpiredError") {
                await prisma.refreshToken.deleteMany({
                    where: { token: refreshToken }
                });
            }

            clearRefreshCookie(res);

            return res.status(401).json({
                message: "Invalid or expired refresh token"
            });
        }

        if (decoded.id !== storedToken.user.id) {
            clearRefreshCookie(res);

            return res.status(401).json({
                message: "Invalid refresh token"
            });
        }

        const roles = storedToken.user.userRoles.map(
            userRole => userRole.role.code
        );

        const { userRoles, ...user } = storedToken.user;

        const accessToken = jwt.sign(
            {
                id: user.id,
                email: user.email,
                roles
            },
            JWT_SECRET,
            {
                expiresIn: "10m"
            }
        );

        return res.status(200).json({
            accessToken,
            user: {
                ...user,
                roles: userRoles.map(
                    userRole => userRole.role
                )
            }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
};
