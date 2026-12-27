
let userIP = "";

let allPostOffices = [];

window.addEventListener("load", async function () {
    try {
        let response = await fetch("https://api.ipify.org?format=json");
        let data = await response.json();

        userIP = data.ip;

        document.getElementById("ipAddress").innerText = userIP;

    } catch (error) {
        document.getElementById("ipAddress").innerText = "Unable to get IP";
    }
});

document.getElementById("getStarted").addEventListener("click", async function () {

    try {
        let response = await fetch(`https://ipapi.co/${userIP}/json/`);
        let data = await response.json();

        if (data.error) {
            alert("Unable to fetch location information");
            return;
        }

        document.getElementById("result").style.display = "block";

        document.getElementById("timezone").innerText = data.timezone || "Not Available";
        document.getElementById("pincode").innerText = data.postal || "Not Available";
        document.getElementById("message").innerText = data.error ? data.reason : "Number of post offices found";
        document.getElementById("city").innerText = data.city || "Not Available";
        document.getElementById("region").innerText = data.region || "Not Available";
        document.getElementById("organization").innerText = data.org || "Not Available";
        document.getElementById("hostname").innerText = data.hostname || "Not Available";
        document.getElementById("latitude").innerText = data.latitude || "Not Available";
        document.getElementById("longitude").innerText = data.longitude || "Not Available";

        let latitude = data.latitude;
        let longitude = data.longitude;

        document.getElementById("map").src =
            `https://maps.google.com/maps?q=${latitude},${longitude}&z=14&output=embed`;

        function updateTime() {
            let currentTime = new Date();

            let time = new Intl.DateTimeFormat("en-IN", {
                timeZone: data.timezone,
                dateStyle: "full",
                timeStyle: "medium"
            }).format(currentTime);

            document.getElementById("dateTime").innerText = time;
        }

        updateTime();

        setInterval(updateTime, 1000);

        if (data.postal) {
            getPostOffices(data.postal);
        } else {
            document.getElementById("postOfficeList").innerHTML =
                "<p>Pincode is not available.</p>";
        }

    } catch (error) {
        alert("Something went wrong. Please try again.");
    }

});

async function getPostOffices(pincode) {

    try {
        let response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
        let data = await response.json();

        if (data[0].Status === "Success") {

            allPostOffices = data[0].PostOffice;

            document.getElementById("message").innerText =
                allPostOffices.length + " post offices found";

            displayPostOffices(allPostOffices);

        } else {
            document.getElementById("postOfficeList").innerHTML =
                "<p>No post offices found.</p>";
        }

    } catch (error) {
        document.getElementById("postOfficeList").innerHTML =
            "<p>Unable to fetch post offices.</p>";
    }
}

function displayPostOffices(postOffices) {

    let postOfficeList = document.getElementById("postOfficeList");

    postOfficeList.innerHTML = "";

    postOffices.forEach(function (office) {

        let card = document.createElement("div");

        card.className = "post-card";

        card.innerHTML = `
            <p>Name: ${office.Name}</p>
            <p>Branch Type: ${office.BranchType}</p>
            <p>Delivery Status: ${office.DeliveryStatus}</p>
            <p>District: ${office.District}</p>
            <p>Division: ${office.Division}</p>
        `;

        postOfficeList.appendChild(card);

    });
}

document.getElementById("search").addEventListener("input", function () {

    let searchValue = this.value.toLowerCase();

    let filteredOffices = allPostOffices.filter(function (office) {

        return office.Name.toLowerCase().includes(searchValue) ||
            office.BranchType.toLowerCase().includes(searchValue);

    });

    displayPostOffices(filteredOffices);

});
