async function getJSON(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    return response.json();
}

async function loadDashboard() {

    try {

        const company = await getJSON("/api/company");
        const health = await getJSON("/api/health");
        const version = await getJSON("/api/version");
        const samuel = await getJSON("/api/samuel");
        const services = await getJSON("/api/services");
        const projects = await getJSON("/api/projects");

        document.getElementById("companyCard").innerHTML = `
            <strong>${company.legalName}</strong><br>
            Headquarters: ${company.headquarters}<br>
            Founded: ${company.founded}
        `;

        document.getElementById("healthCard").innerHTML = `
            <span class="status-ok">${health.status}</span><br>
            Stage: ${health.stage}
        `;

        document.getElementById("versionCard").innerHTML = `
            Version ${version.version}<br>
            ${version.stage}
        `;

        document.getElementById("samuelCard").innerHTML = `
            ${samuel.status}<br>
            ${samuel.project}
        `;

        document.getElementById("servicesList").innerHTML =
            services.services.map(service => `
                <div class="item-card">
                    <h3>${service.name}</h3>
                    <strong>${service.category}</strong>
                    <p>${service.description}</p>
                </div>
            `).join("");

        document.getElementById("projectsList").innerHTML =
            projects.projects.map(project => `
                <div class="item-card">
                    <h3>${project.name}</h3>
                    <strong>${project.category}</strong><br>
                    Status:
                    <span class="status-dev">${project.status}</span>
                    <p>${project.description}</p>
                </div>
            `).join("");

        console.log("✅ Dashboard loaded successfully.");

    } catch (error) {

        console.error(error);

        document.body.insertAdjacentHTML(
            "beforeend",
            `<p style="color:red;text-align:center;">
                Failed to load dashboard data.
            </p>`
        );

    }

}

document.addEventListener("DOMContentLoaded", loadDashboard);
