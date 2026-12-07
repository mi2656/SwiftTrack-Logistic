// SWIFTTRACK LOGISTICS

// Google Sheets Package Database Integration

const CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vS1AT2TACtbNDF1KzfPItroV4udEti7qaw8gkdUjdRp8Gv2xvcEdOkirkVut4M1dnW5Wi8CA_kLZO1T/pub?output=csv";

let packages = {};

let databaseError = false;


// 1. READ CSV DATA

function parseCSV(text) {

    const rows = [];

    let row = [];

    let value = "";

    let insideQuotes = false;

    for (let i = 0; i < text.length; i++) {

        const char = text[i];

        if (char === '"') {

            if (insideQuotes && text[i + 1] === '"') {

                value += '"';

                i++;

            } else {

                insideQuotes = !insideQuotes;

            }

        } else if (char === "," && !insideQuotes) {

            row.push(value);

            value = "";

        } else if ((char === "\n" || char === "\r") && !insideQuotes) {

            if (char === "\r" && text[i + 1] === "\n") {

                i++;

            }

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


// 2. CONVERT TRACKING HISTORY INTO TIMELINE EVENTS

function parseTrackingHistory(historyText) {

    if (!historyText) return [];

    return historyText.split("/").map(segment => {

        const parts = segment.trim().split(/\s-\s/);

        return {

            title: (parts[0] || "").trim(),

            date: (parts[1] || "").trim(),

            location: parts.slice(2).join(" - ").trim()

        };

    }).filter(event => event.title);

}


// 3. LOAD PACKAGES FROM GOOGLE SHEETS

async function loadPackages() {

    try {

        const response = await fetch(CSV_URL);

        if (!response.ok) {

            throw new Error("Unable to retrieve spreadsheet.");

        }

        const csvText = await response.text();

        const rows = parseCSV(csvText);

        // Find the actual header row

        const headerIndex = rows.findIndex(row =>

            row.some(cell =>

                cell.replace(/^\uFEFF/, "").trim().toLowerCase()

                === "tracking number"

            )

        );

        if (headerIndex === -1) {

            throw new Error("Tracking number column was not found.");

        }

        const headers = rows[headerIndex].map(header =>

            header.replace(/^\uFEFF/, "").trim().toLowerCase()

        );

        const column = name => headers.indexOf(name.toLowerCase());

        const getValue = (row, name) => {

            const index = column(name);

            return index === -1 ? "" : (row[index] || "").trim();

        };

        packages = {};

        rows.slice(headerIndex + 1).forEach(row => {

            const trackingNumber = getValue(row, "Tracking number");

            if (!trackingNumber) return;

            const history = parseTrackingHistory(

                getValue(row, "Tracking History")

            );

            const latestEvent = history[history.length - 1];

            packages[trackingNumber.toUpperCase()] = {

                status: getValue(row, "Current Status"),

                location:

                    latestEvent?.location ||

                    getValue(row, "Destination") ||

                    getValue(row, "Sender location"),
                address: getValue(row, "Delivery Address"),

                eta: getValue(row, "Estimated delivery date"),

                shipping: getValue(row, "Shipping method"),

                updated: latestEvent?.date || "Not available",

                history: history

            };

        });

        if (Object.keys(packages).length === 0) {

            throw new Error("No package records were found.");

        }

        databaseError = false;

        console.log("Package database loaded:", Object.keys(packages).length);

    } catch (error) {

        console.error("Database loading error:", error);

        databaseError = true;

    }

}


// Start loading the database

const databasePromise = loadPackages();


// 4. DISPLAY PACKAGE INFORMATION

async function trackPackage() {

    const input = document.getElementById("trackingInput");

    const trackingNumber = input.value.trim().toUpperCase();

    const errorMessage = document.getElementById("errorMessage");

    const resultBox = document.getElementById("trackingResult");

    errorMessage.textContent = "";

    resultBox.hidden = true;

    if (trackingNumber === "") {

        errorMessage.textContent =

            "Please enter a tracking number.";

        return;

    }

    // Wait for the database to finish loading

    await databasePromise;

    if (databaseError) {

        errorMessage.textContent =

            "Unable to load the package database. Please try again later.";

        return;

    }

    const shipment = packages[trackingNumber];

    if (!shipment) {

        errorMessage.textContent =

            "Tracking number not found. Please check and try again.";

        return;

    }

    // Display package information

    document.getElementById("resultTracking").textContent =

        trackingNumber;

    document.getElementById("resultLocation").textContent =
    document.getElementById("resultAddress").textContent =
    shipment.address || "Address not available";
        shipment.location || "Not available";

    document.getElementById("resultETA").textContent =

        shipment.eta || "Not available";

    document.getElementById("resultShipping").textContent =

        shipment.shipping || "Not available";

    document.getElementById("resultUpdated").textContent =

        shipment.updated || "Not available";


    // Display package status

    const statusBadge = document.getElementById("statusBadge");

    statusBadge.textContent = shipment.status;

    statusBadge.className = "status-badge";

    const status = shipment.status.toUpperCase();

    if (status === "DELIVERED") {

        statusBadge.classList.add("delivered");

    } else if (

        status.includes("TRANSIT") ||

        status.includes("DELIVERY") ||

        status === "SHIPPED" ||

        status === "DELAYED"

    ) {

        statusBadge.classList.add("transit");

    } else {

        statusBadge.classList.add("processing");

    }


    // Display shipment journey

    const historyContainer =

        document.getElementById("trackingHistory");

    historyContainer.innerHTML = "";

    shipment.history.forEach(event => {

        const item = document.createElement("div");

        item.className = "timeline-item";

        const title = document.createElement("h4");

        title.textContent = event.title;

        const location = document.createElement("p");

        location.textContent = event.location || "Location not provided";

        const date = document.createElement("time");

        date.textContent = event.date;

        item.appendChild(title);

        item.appendChild(location);

        item.appendChild(date);

        historyContainer.appendChild(item);

    });


    // Show tracking results

    resultBox.hidden = false;

    resultBox.scrollIntoView({

        behavior: "smooth",

        block: "start"

    });

}


// 5. ALLOW CUSTOMERS TO PRESS ENTER

document.getElementById("trackingInput")

    .addEventListener("keydown", function(event) {

        if (event.key === "Enter") {

            trackPackage();

        }

    });
 
