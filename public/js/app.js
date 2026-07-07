// PEMTS v0.3.0 - Atlas

document.addEventListener("DOMContentLoaded", () => {

    const banner = document.querySelector(".status-banner");

    if (banner) {

        const now = new Date();

        banner.innerHTML = `
            <div class="container">
                <strong>🟢 Platform Status:</strong>
                Operational |
                Nigeria 🇳🇬 First |
                Azure ☁️ Online |
                Version <strong>v0.3.0 Atlas</strong>
                <br>
                Last Loaded: ${now.toLocaleString()}
            </div>
        `;

    }

});
