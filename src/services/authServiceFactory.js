function createAuthService({
    userModel,
    bcrypt,
    generateToken,
    validateRegistration
} = {}) {
    if (!userModel || !bcrypt || !generateToken || !validateRegistration) {
        throw new TypeError(
            "User model, bcrypt, token generator, and registration validator are required."
        );
    }

    async function registerUser(data) {
        const validation = validateRegistration(data);

        if (!validation.valid) {
            throw new Error(validation.message);
        }

        const { fullName, email, password } = data;

        const existingUser = await userModel.findUserByEmail(email);

        if (existingUser) {
            const error = new Error("Email already exists.");
            error.statusCode = 409;
            throw error;
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await userModel.createUser(
            fullName,
            email,
            hashedPassword
        );

        const token = generateToken({
            id: user.id,
            email: user.email,
            role: user.role
        });

        return {
            id: user.id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            token
        };
    }

    async function loginUser(data) {
        const { email, password } = data;

        if (!email || !password) {
            throw new Error("Email and password are required.");
        }

        const user = await userModel.findUserByEmail(email);

        if (!user) {
            throw new Error("Invalid email or password.");
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            throw new Error("Invalid email or password.");
        }

        const token = generateToken({
            id: user.id,
            email: user.email,
            role: user.role
        });

        return {
            id: user.id,
            fullName: user.fullName,
            email: user.email,
            role: user.role,
            token
        };
    }

    return {
        registerUser,
        loginUser
    };
}

module.exports = { createAuthService };
