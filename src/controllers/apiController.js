const authService = require("../services/authService");
const userModel = require("../models/userModel");
const projects = require("../data/projects");
const services = require("../data/services");
const company = require("../data/company");
exports.home = (req, res) => {
    res.json({
        message: "Welcome to the PEMTS API",
        documentation: "/docs (Coming Soon)",
        version: "0.3.0",
        stage: "Foundation"
    });
};

exports.health = (req, res) => {
    res.json({
        status: "OK",
        project: "PEMTS",
        version: "0.3.0",
        stage: "Foundation",
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
};

exports.version = (req, res) => {
    res.json({
        name: "PEMTS",
        version: "0.3.0",
        stage: "Foundation",
        motto: "Build with Purpose. Scale with Wisdom. Serve with Kindness."
    });
};

exports.samuel = (req, res) => {
    res.json({
        name: "Samuel AI",
        status: "Coming Soon",
        description: "Personal AI assistant for learning, mentoring, development and productivity.",
        project: "PEMTS"
    });
};

exports.roadmap = (req, res) => {
    res.json({
        current: "Foundation",
        next: [
            "Responsive Website",
            "Samuel AI",
            "Developer Portal",
            "Authentication",
            "Cloud Services",
            "Africa Expansion"
        ]
    });
};

exports.services = (req, res) => {
    res.json({
        company: "PEMTS",
        total: services.length,
        services
    });
};

exports.company = (req, res) => {
    res.json(company);
};

exports.projects = (req, res) => {
    res.json({
        company: "PEMTS",
        total: projects.length,
        projects
    });
};

exports.register = async (req, res) => {

    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
        return res.status(400).json({
            error: "All fields are required."
        });
    }

    try {

        const hashedPassword = await authService.hashPassword(password);

        userModel.createUser(
            {
                fullName,
                email,
                password: hashedPassword
            },
            (err, id) => {

                if (err) {
                    return res.status(500).json({
                        error: err.message
                    });
                }

                res.status(201).json({
                    message: "User created successfully.",
                    userId: id
                });

            }
        );

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }

};

exports.login = async (req, res) => {

    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            error: "Email and password are required."
        });
    }

    userModel.findUserByEmail(email, async (err, user) => {
    console.log("User found:", user);

        if (err) {
            return res.status(500).json({
                error: err.message
            });
        }

        if (!user) {
            return res.status(401).json({
                error: "Invalid email or password."
            });
        }

        const validPassword = await authService.comparePassword(
            password,
            user.password
        );
        
        console.log("Password valid:", validPassword);

        if (!validPassword) {
            return res.status(401).json({
                error: "Invalid email or password."
            });
        }

        res.json({
            message: "Login successful.",
            user: {
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                role: user.role
            }
        });

    });

};
