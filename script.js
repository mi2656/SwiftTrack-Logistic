let packages = {};

const sheetURL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vS1AT2TACtbNDF1KzfPItroV4udEti7qaw8gkdUjdRp8Gv2xvcEdOkirkVut4M1dnW5Wi8CA_kLZO1T/pub?output=tsv";
async function loadPackages() {
    try {
        const response = await fetch(sheetURL);

        if (!response.ok) {
            throw new Error("Could not load database.");
        }

        const text = await response.text();

        const rows = text.trim().split("\n").map(row => row.split("\t"));

        const headers = rows[0].map(header => header.trim());

        packages = {};

        rows.slice(1).forEach(row => {
            const data = {};

            headers.forEach((header, index) => {
                data[header] = row[index]?.trim() || "";
            });

            const trackingNumber = data["Tracking number"];

            if (!trackingNumber) return;

            const history = data["Tracking History"]
                .split("/")
                .map(item => item.trim())
                .filter(item => item !== "");

            packages[trackingNumber] = {
                product: data["Product"],
                location: history.length
                    ? history[history.length - 1].split(" - ").pop()
                    : data["Destination"],
                delivery: data["Estimated delivery date"],
                shipping: data["Shipping method"],
                address: data["Delivery Address"],
                status: data["Current Status"],
                history: history
            };
        });

        console.log("Packages loaded:", Object.keys(packages).length);

    } catch (error) {
        console.error("Database loading error:", error);
        alert("Unable to load package database. Please try again later.");
    }
}
   "STL-2026-00126": {
       product: "Phone Case",
       location: "Langley, BC",
       delivery: "September 21, 2026",
       shipping: "Express Shipping",
       status: "OUT FOR DELIVERY",
       progress: 5,
       history: [
           ["September 17", "Surrey, BC", "Order placed"],
           ["September 17", "Surrey Warehouse", "Processing"],
           ["September 18", "Richmond, BC", "Package shipped"],
           ["September 19", "Langley, BC", "In transit"],
           ["September 21", "Langley, BC", "Out for delivery"]
       ]
   },
   "STL-2026-00127": {
       product: "Bluetooth Speaker",
       location: "Customer Address",
       delivery: "September 20, 2026",
       shipping: "Express Shipping",
       status: "DELIVERED",
       progress: 6,
       history: [
           ["September 16", "Vancouver, BC", "Order placed"],
           ["September 16", "Vancouver Warehouse", "Processing"],
           ["September 17", "Richmond, BC", "Package shipped"],
           ["September 18", "Langley, BC", "In transit"],
           ["September 20", "Langley, BC", "Out for delivery"],
           ["September 20", "Customer Address", "Delivered"]
       ]
   }
};

function trackPackage() {
   const input = document
       .getElementById("trackingInput")
       .value
       .trim()
       .toUpperCase();
   const result = document.getElementById("result");
   if (!packages[input]) {
       alert(
           "Tracking number not found.\n\n" +
           "Try STL-2026-00125, STL-2026-00126, or STL-2026-00127."
       );
       result.classList.add("hidden");
       return;
   }

   const packageData = packages[input];

   // Show result
   result.classList.remove("hidden");

   // Basic information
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

   // Timeline
   for (let i = 1; i <= 6; i++) {
       const step =
           document.getElementById("step" + i);
       step.classList.remove(
           "completed",
           "current"
       );
       if (i < packageData.progress) {
           step.classList.add("completed");
       } else if (i === packageData.progress) {
           step.classList.add("current");
       }
   }

   // Tracking history
   const history =
       document.getElementById("history");
   history.innerHTML = "";

   packageData.history.forEach(item => {
       const div =
           document.createElement("div");
       div.className = "history-item";
       div.innerHTML = `
<div>
<strong>${item[2]}</strong>
<br>
<span>${item[1]}</span>
</div>
<span>${item[0]}</span>
       `;
       history.appendChild(div);
   });

   // Scroll to result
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
