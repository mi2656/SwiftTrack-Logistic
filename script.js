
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
