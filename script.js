
let userIP = "";
let allPostOffices = [];
let timer;

window.addEventListener("load", async function () {

    try {
        let response = await fetch("https://api.ipify.org?format=json");

        if (!response.ok) {
            throw new Error("Unable to get IP address");
        }

        let data = await response.json();

        userIP = data.ip;

        document.getElementById("ipAddress").innerText = userIP;

    } catch (error) {

        document.getElementById("ipAddress").innerText = "Unable to get IP";

        document.getElementById("error").innerText =
            "Unable to retrieve your IP address. Please refresh the page.";

    }

});

document.getElementById("getStarted").addEventListener("click", async function () {

    let button = document.getElementById("getStarted");
    let error = document.getElementById("error");

    if (!userIP) {
        error.innerText = "IP address is not available. Please refresh the page.";
        return;
    }

    button.disabled = true;
    button.innerText = "Loading...";
    error.innerText = "";

    try {

        let response = await fetch(`https://ipinfo.io/${userIP}/geo`);

        if (!response.ok) {
            throw new Error("Unable to fetch user information");
        }

        let data = await response.json();

        if (!data.loc || !data.timezone) {
            throw new Error("Location information is unavailable");
        }

        let coordinates = data.loc.split(",");

        let latitude = coordinates[0];
        let longitude = coordinates[1];

        document.getElementById("result").style.display = "block";

        document.getElementById("timezone").innerText = data.timezone || "Not Available";
        document.getElementById("pincode").innerText = data.postal || "Not Available";
        document.getElementById("city").innerText = data.city || "Not Available";
        document.getElementById("region").innerText = data.region || "Not Available";
        document.getElementById("organization").innerText = data.org || "Not Available";
        document.getElementById("hostname").innerText = data.hostname || "Not Available";
        document.getElementById("latitude").innerText = latitude;
        document.getElementById("longitude").innerText = longitude;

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

        clearInterval(timer);
        updateTime();
        timer = setInterval(updateTime, 1000);

        if (data.postal) {

            await getPostOffices(data.postal);

        } else {

            document.getElementById("message").innerText =
                "Pincode is not available";

            document.getElementById("postOfficeList").innerHTML =
                '<p class="no-data">Pincode not available.</p>';

        }

    } catch (error) {

        document.getElementById("result").style.display = "none";

        document.getElementById("error").innerText =
            "Something went wrong. Please try again.";

    } finally {

        button.disabled = false;
        button.innerText = "Get Started";

    }

});

async function getPostOffices(pincode) {

    try {

        let response = await fetch(
            `https://api.postalpincode.in/pincode/${encodeURIComponent(pincode)}`
        );

        if (!response.ok) {
            throw new Error("Unable to fetch post offices");
        }

        let data = await response.json();

        if (data[0].Status === "Success" && data[0].PostOffice) {

            allPostOffices = data[0].PostOffice;

            document.getElementById("message").innerText =
                allPostOffices.length + " post offices found";

            displayPostOffices(allPostOffices);

        } else {

            allPostOffices = [];

            document.getElementById("message").innerText =
                "No post offices found";

            document.getElementById("postOfficeList").innerHTML =
                '<p class="no-data">No post offices found.</p>';

        }

    } catch (error) {

        document.getElementById("message").innerText =
            "Unable to fetch post offices";

        document.getElementById("postOfficeList").innerHTML =
            '<p class="no-data">Something went wrong while fetching post offices.</p>';

    }

}

function displayPostOffices(postOffices) {

    let postOfficeList = document.getElementById("postOfficeList");

    postOfficeList.innerHTML = "";

    if (postOffices.length === 0) {

        postOfficeList.innerHTML =
            '<p class="no-data">No matching post offices found.</p>';

        return;

    }

    postOffices.forEach(function (office) {

        let card = document.createElement("div");

        card.className = "post-card";

        let details = [
            ["Name", office.Name],
            ["Branch Type", office.BranchType],
            ["Delivery Status", office.DeliveryStatus],
            ["District", office.District],
            ["Division", office.Division],
            ["Region", office.Region],
            ["State", office.State],
            ["Pincode", office.Pincode]
        ];

        details.forEach(function (detail) {

            let paragraph = document.createElement("p");
            paragraph.textContent = detail[0] + ": " + (detail[1] || "Not Available");
            card.appendChild(paragraph);

        });

        postOfficeList.appendChild(card);

    });

}

document.getElementById("search").addEventListener("input", function () {

    let searchValue = this.value.toLowerCase();

    let filteredOffices = allPostOffices.filter(function (office) {

        return (
            (office.Name || "").toLowerCase().includes(searchValue) ||
            (office.BranchType || "").toLowerCase().includes(searchValue)
        );

    });

    displayPostOffices(filteredOffices);

});
