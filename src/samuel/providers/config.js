// =====================================
// Samuel AI Provider Configuration
// PEMTS Atlas
// =====================================

function getProviderConfig() {

    return {
        provider: process.env.SAMUEL_PROVIDER || "test",
        model: process.env.SAMUEL_MODEL || null,
        timeout: Number(
            process.env.SAMUEL_PROVIDER_TIMEOUT || 30000
        )
    };

}

module.exports = {
    getProviderConfig
};