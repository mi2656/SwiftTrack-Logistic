
// ==========================================
// SWIFTTRACK LOGISTICS
// CSV DATABASE CONNECTION
// ==========================================

const CSV_URL = "./packages.csv";

let packages = {};

// ==========================================
// READ CSV FILE
// ==========================================

function parseCSV(text) {
    const rows = [];
    let row = [];
    let value = "";
    let insideQuotes = false;

    text = text.replace(/^\uFEFF/, "");

    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const next = text[i + 1];

        if (char === '"') {
            if (insideQuotes && next === '"') {
                value += '"';
                i++;
            } else {
                insideQuotes = !insideQuotes;
            }
        } else if (char === "," && !insideQuotes) {
            row.push(value);
            value = "";
        } else if ((char === "\n" || char === "\r") && !insideQuotes) {
            if (char === "\r" && next === "\n") i++;

            row.push(value);

            if (row.some(cell => cell.trim() !== "")) {
                rows.push(row);
            }

            row = [];
            value = "";
        } else {
            value += char;
        }
    }

    row.push(value);

    if (row.some(cell => cell.trim() !== "")) {
        rows.push(row);
    }

    return rows;
}

// ==========================================
// READ TRACKING HISTORY
// ==========================================

function parseHistory(historyText) {
    if (!historyText) return [];

    return historyText
        .split("/")
        .map(entry => entry.trim())
        .filter(entry => entry !== "")
        .map(entry => {
            const parts = entry.split(/\s+-\s+/);

            return {
                event: (parts[0] || "").trim(),
                date: (parts[1] || "").trim(),
                location: (parts[2] || "").trim(),
                note: parts.slice(3).join(" - ").trim()
            };
        });
}

// ==========================================
// LOAD PACKAGES FROM CSV
// ==========================================

async function loadPackages() {
    try {
        const response = await fetch(CSV_URL, {
            cache: "no-store"
        });

        if (!response.ok) {
            throw new Error("Could not load the CSV database.");
        }

        const csvText = await response.text();
        const rows = parseCSV(csvText);

        // Find the header row automatically.
        // This also handles the blank first row
        // in your current database.

        const headerIndex = rows.findIndex(row =>
            row.some(cell =>
                cell.trim().toLowerCase() === "tracking number"
            )
        );

        if (headerIndex === -1) {
            throw new Error("Tracking number column not found.");
        }

        const headers = rows[headerIndex].map(header =>
            header.trim().toLowerCase()
        );

        const column = name => headers.indexOf(name.toLowerCase());

        const trackingCol = column("Tracking number");
        const productCol = column("Product");
        const shippingCol = column("Shipping method");
        const statusCol = column("Current Status");
        const deliveryCol = column("Estimated delivery date");
        const historyCol = column("Tracking History");
        const destinationCol = column("Destination");
        const addressCol = column("Delivery Address");

        if ([trackingCol, productCol, shippingCol,
             statusCol, deliveryCol, historyCol].some(i => i === -1)) {
            throw new Error("One or more required CSV columns are missing.");
        }

        packages = {};

        rows.slice(headerIndex + 1).forEach(row => {
            const trackingNumber = (row[trackingCol] || "")
                .trim()
                .toUpperCase();

            if (!trackingNumber) return;

            const history = parseHistory(row[historyCol] || "");

            const latestHistory = history.length
                ? history[history.length - 1]
                : null;

            packages[trackingNumber] = {
                product: (row[productCol] || "").trim(),
                location: latestHistory?.location ||
                    (row[destinationCol] || "").trim(),
                delivery: (row[deliveryCol] || "").trim(),
                shipping: (row[shippingCol] || "").trim(),
                status: (row[statusCol] || "").trim().toUpperCase(),
                destination: destinationCol === -1 ? "" :
                    (row[destinationCol] || "").trim(),
                address: addressCol === -1 ? "" :
                    (row[addressCol] || "").trim(),
                history: history
            };
        });

        console.log(
            "SwiftTrack database loaded:",
            Object.keys(packages).length,
            "packages"
        );

    } catch (error) {
        console.error("Database error:", error);
        alert(
            "Unable to load the tracking database. " +
            "Please try again later."
        );
    }
}

// ==========================================
// MAP STATUS TO SHIPMENT TIMELINE
// ==========================================

function getProgress(status) {
    const progressMap = {
        "ORDER PLACED": 1,
        "PROCESSING": 2,
        "AWAITING PICKUP": 2,
        "SHIPPED": 3,
        "IN TRANSIT": 4,
        "DELAYED": 4,
        "OUT FOR DELIVERY": 5,
        "RESCHEDULE": 5,
        "DELIVERED": 6
    };

    return progressMap[status] || 1;
}

// ==========================================
// TRACK PACKAGE
// ==========================================

async function trackPackage() {
    const input = document
        .getElementById("trackingInput")
        .value
        .trim()
        .toUpperCase();

    const result = document.getElementById("result");

    if (!input) {
        alert("Please enter a tracking number.");
        return;
    }

    // Make sure the CSV has loaded.

    if (Object.keys(packages).length === 0) {
        await loadPackages();
    }

    if (!packages[input]) {
        alert(
            "Tracking number not found.\n\n" +
            "Please check your tracking number and try again."
        );

        result.classList.add("hidden");
        return;
    }

    const packageData = packages[input];

    // Show result

    result.classList.remove("hidden");

    // Package information

    document.getElementById("trackingNumber").textContent = input;

    document.getElementById("product").textContent =
        packageData.product;

    document.getElementById("location").textContent =
        packageData.location;

    document.getElementById("delivery").textContent =
        packageData.delivery;

    document.getElementById("shipping").textContent =
        packageData.shipping;

    document.getElementById("statusBadge").textContent =
        packageData.status;

    // Shipment progress

    const progress = getProgress(packageData.status);

    for (let i = 1; i <= 6; i++) {
        const step = document.getElementById("step" + i);

        step.classList.remove("completed", "current");

        if (i < progress) {
            step.classList.add("completed");
        } else if (i === progress) {
            step.classList.add("current");
        }
    }

    // Tracking history

    const historyContainer = document.getElementById("history");

    historyContainer.innerHTML = "";

    packageData.history.forEach(item => {
        const div = document.createElement("div");

        div.className = "history-item";

        const details = document.createElement("div");

        const event = document.createElement("strong");
        event.textContent = item.event;

        const location = document.createElement("span");
        location.textContent = item.location +
            (item.note ? " — " + item.note : "");

        details.appendChild(event);
        details.appendChild(document.createElement("br"));
        details.appendChild(location);

        const date = document.createElement("span");
        date.textContent = item.date;

        div.appendChild(details);
        div.appendChild(date);

        historyContainer.appendChild(div);
    });

    // Scroll to results

    result.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// ==========================================
// LOAD DATABASE WHEN PAGE OPENS
// ==========================================

document.addEventListener("DOMContentLoaded", () => {
    loadPackages();

    // Allow ENTER key to search

    document
        .getElementById("trackingInput")
        .addEventListener("keydown", event => {
            if (event.key === "Enter") {
                trackPackage();
            }
        });
});
