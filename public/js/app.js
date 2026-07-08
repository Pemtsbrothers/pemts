async function loadCompany() {
    try {
        const response = await fetch("/api/company");
        const company = await response.json();

        const title = document.querySelector(".hero h1");

        if (title) {
            title.textContent = company.name;
        }

        const tagline = document.querySelector(".tagline");

        if (tagline) {
            tagline.innerHTML = `
                ${company.mission}<br>
                <small>Version ${company.version}</small>
            `;
        }

        console.log("Company loaded:", company);

    } catch (error) {
        console.error("Unable to load company information.", error);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadCompany();
});
