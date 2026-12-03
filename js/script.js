
// =============================
// ZACKS STORE DASHBOARD
// =============================

// Display current date
const dateElement = document.getElementById("current-date");

dateElement.textContent = new Date().toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric"
});


// SIDEBAR NAVIGATION
const navLinks = document.querySelectorAll(".nav-link, .view-link");
const sections = document.querySelectorAll(".page-section");
const pageTitle = document.getElementById("page-title");

navLinks.forEach(link => {
    link.addEventListener("click", function(event) {
        event.preventDefault();

        const sectionName = this.dataset.section;

        if (!sectionName) return;

        // Hide all sections
        sections.forEach(section => {
            section.classList.remove("active");
        });

        // Show selected section
        const selectedSection = document.getElementById(sectionName);

        if (selectedSection) {
            selectedSection.classList.add("active");
        }

        // Update active navigation
        document.querySelectorAll(".nav-link").forEach(nav => {
            nav.classList.remove("active");
        });

        const activeLink = document.querySelector(
            `.nav-link[data-section="${sectionName}"]`
        );

        if (activeLink) {
            activeLink.classList.add("active");
        }

        // Update page heading
        const titles = {
            dashboard: "Dashboard Overview",
            products: "Product Management",
            orders: "Order Management",
            customers: "Customer Management"
        };

        pageTitle.textContent = titles[sectionName];
    });
});


// TABLE SEARCH
document.querySelectorAll(".table-search").forEach(input => {

    input.addEventListener("input", function() {

        const tableId = this.dataset.search;
        const table = document.getElementById(tableId);

        if (!table) return;

        const searchValue = this.value.toLowerCase();

        const rows = table.querySelectorAll("tbody tr");

        rows.forEach(row => {
            const rowText = row.textContent.toLowerCase();

            row.style.display = rowText.includes(searchValue)
                ? ""
                : "none";
        });

    });

});


// TABLE FILTER
document.querySelectorAll(".table-filter").forEach(select => {

    select.addEventListener("change", function() {

        const tableId = this.dataset.filter;
        const table = document.getElementById(tableId);

        if (!table) return;

        const filterValue = this.value.toLowerCase();
        const rows = table.querySelectorAll("tbody tr");

        rows.forEach(row => {

            const rowText = row.textContent.toLowerCase();

            row.style.display =
                filterValue === "all" || rowText.includes(filterValue)
                    ? ""
                    : "none";

        });

    });

});


// DOWNLOAD REPORT
const downloadButton = document.getElementById("download-report");

downloadButton.addEventListener("click", function() {

    const report = `
ZACKS STORE - SALES REPORT
Generated: ${new Date().toLocaleDateString()}

Total Revenue: KSh 248,500
Total Orders: 1,245
Total Products: 356
Total Customers: 892
`;

    const file = new Blob([report], {
        type: "text/plain"
    });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(file);
    link.download = "zacks-store-report.txt";

    link.click();

    URL.revokeObjectURL(link.href);

});
