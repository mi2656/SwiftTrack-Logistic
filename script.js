
const sheetURL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vS1AT2TACtbNDF1KzfPItroV4udEti7qaw8gkdUjdRp8Gv2xvcEdOkirkVut4M1dnW5Wi8CA_kLZO1T/pub?gid=0&single=true&output=tsv";

let packages = {};

async function loadPackages() {
    try {
        const response = await fetch(sheetURL);

        if (!response.ok) {
            throw new Error("Could not load the database.");
        }

        const text = await response.text();
        const rows = text.trim().split(/\r?\n/);

        const headers = rows[0].split("\t").map(header =>
            header.trim().toLowerCase()
        );

        packages = {};

        rows.slice(1).forEach(row => {
            const values = row.split("\t");

            const packageData = {};

            headers.forEach((header, index) => {
                packageData[header] = values[index]?.trim() || "";
            });

            const trackingNumber = packageData["tracking number"];

            if (trackingNumber) {
                packages[trackingNumber.toUpperCase()] = packageData;
            }
        });

        console.log("Packages loaded:", Object.keys(packages).length);

    } catch (error) {
        console.error("Database loading error:", error);
    }
}

loadPackages();




async function trackPackage() {
    await loadPackages();

    const input = document
        .getElementById("trackingInput")
        .value
        .trim()
        .toUpperCase();

    const result = document.getElementById("result");

    const packageData = packages[input];

    if (!packageData) {
        alert("Tracking number not found. Please check your tracking number.");
        result.classList.add("hidden");
        return;
    }

    // Read information from Google Sheets
    const product = packageData["product"];
    const location = packageData["destination"];
    const delivery = packageData["estimated delivery date"];
    const shipping = packageData["shipping method"];
    const status = packageData["current status"];
    const address = packageData["delivery address"];

    // Determine shipment progress
    const currentStatus = status.toUpperCase();

    let progress = 1;

    if (currentStatus.includes("PROCESSING")) {
        progress = 2;
    } else if (currentStatus.includes("SHIPPED")) {
        progress = 3;
    } else if (
        currentStatus.includes("TRANSIT") ||
        currentStatus.includes("DELAY")
    ) {
        progress = 4;
    } else if (
        currentStatus.includes("OUT FOR DELIVERY")
    ) {
        progress = 5;
    } else if (currentStatus.includes("DELIVERED")) {
        progress = 6;
    }

    // Display package information
    result.classList.remove("hidden");

    document.getElementById("trackingNumber").textContent = input;
    document.getElementById("product").textContent = product;
    document.getElementById("location").textContent = location;
    document.getElementById("delivery").textContent = delivery;
    document.getElementById("shipping").textContent = shipping;
    document.getElementById("deliveryAddress").textContent = address;
    document.getElementById("statusBadge").textContent = status;

    // Update shipment timeline
    for (let i = 1; i <= 6; i++) {
        const step = document.getElementById("step" + i);

        step.classList.remove("completed", "current");

        if (i < progress) {
            step.classList.add("completed");
        } else if (i === progress) {
            step.classList.add("current");
        }
    }

    // Read tracking history
    const history = document.getElementById("history");
    history.innerHTML = "";

    const historyEvents = packageData["tracking history"].split("/");

    historyEvents.forEach(event => {
        const details = event.split(" - ").map(item => item.trim());

        if (details.length < 3) return;

        const div = document.createElement("div");
        div.className = "history-item";

        const eventInfo = document.createElement("div");

        const title = document.createElement("strong");
        title.textContent = details[0];

        const locationInfo = document.createElement("span");
        locationInfo.textContent = details[2];

        eventInfo.appendChild(title);
        eventInfo.appendChild(document.createElement("br"));
        eventInfo.appendChild(locationInfo);

        const date = document.createElement("span");
        date.textContent = details[1];

        div.appendChild(eventInfo);
        div.appendChild(date);

        history.appendChild(div);
    });

// Display shipping documents
displayShippingDocuments(input);

    // Scroll to results
    result.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}



// Allow ENTER key
document
   .getElementById("trackingInput")
   .addEventListener("keypress", function(event) {
       if (event.key === "Enter") {
           trackPackage();
       }
   });
       
function displayShippingDocuments(trackingNumber) {
    const documentSection = document.getElementById("shippingDocuments");
    const documentList = document.getElementById("documentList");

    documentList.innerHTML = "";

    const packageID = trackingNumber.split("-").pop();

    const availablePackages = [
        "00123", "00124", "00125", "00126",
        "00127", "00128", "00129", "00130",
        "00143", "00156"
    ];

    if (!availablePackages.includes(packageID)) {
        documentSection.classList.add("hidden");
        return;
    }

    documentSection.classList.remove("hidden");

    const documents = [
        { name: "Shipping Label", type: "label" },
        { name: "Shipping Receipt", type: "receipt" },
        { name: "Package Information Card", type: "card" }
    ];

    if (packageID === "00143" || packageID === "00156") {
        documents.push({
            name: "Delivery Notice",
            type: "notice"
        });
    }

    documents.forEach(doc => {
        const link = document.createElement("a");

       
link.href = `documents/${packageID}-${doc.type}.png.png`;
        link.textContent = doc.name;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "document-button";

        documentList.appendChild(link);
    });
}

  
