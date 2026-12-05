
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const userRepository = require(
    "../repositories/user.repository"
);

const AppError = require("../utils/AppError");
const authConfig = require("../config/auth");

const dummyHash = bcrypt.hashSync(
    require("node:crypto").randomBytes(32).toString("hex"),
    authConfig.bcryptRounds
);

function generateToken(user) {
    return jwt.sign(
        {},
        authConfig.secret,
        {
            subject: String(user.id),
            algorithm: "HS256",
            expiresIn: authConfig.expiresIn,
            issuer: authConfig.issuer,
            audience: authConfig.audience
        }
    );
}

async function register(data) {
    const existingUser =
        await userRepository.findByEmail(data.email);

    if (existingUser) {
        throw new AppError(
            "Email is already registered",
            409
        );
    }

    const passwordHash = await bcrypt.hash(
        data.password,
        authConfig.bcryptRounds
    );

    try {
        const user = await userRepository.create(
            data.username,
            data.email,
            passwordHash
        );

        return {
            user,
            token: generateToken(user)
        };

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            throw new AppError(
                "Email is already registered",
                409
            );
        }

        throw error;
    }
}

async function login(data) {
    const user = await userRepository.findByEmail(
        data.email
    );

    const validHash =
        user &&
        /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(
            user.password_hash
        );

    const passwordMatches = await bcrypt.compare(
        data.password,
        validHash ? user.password_hash : dummyHash
    );

    if (!user || !validHash || !passwordMatches) {
        throw new AppError(
            "Invalid email or password",
            401
        );
    }

    return {
        user: {
            id: user.id,
            username: user.username,
            email: user.email
        },
        token: generateToken(user)
    };
}

async function getProfile(userId) {
    const user = await userRepository.findById(userId);

    if (!user) {
        throw new AppError("User not found", 404);
    }

    return user;
}

module.exports = {
    register,
    login,
    getProfile
};