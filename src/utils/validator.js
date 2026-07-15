function validateRegistration(data) {

    if (!data.fullName) {
        return {
            valid: false,
            message: "Full name is required."
        };
    }

    if (!data.email) {
        return {
            valid: false,
            message: "Email is required."
        };
    }

    if (!data.password) {
        return {
            valid: false,
            message: "Password is required."
        };
    }

    if (data.password.length < 6) {
        return {
            valid: false,
            message: "Password must be at least 6 characters."
        };
    }

    return {
        valid: true,
        message: null
    };

}

module.exports = {
    validateRegistration
};
