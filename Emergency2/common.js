const CHUK = { lat: -1.9536, lon: 30.0606 }; // CHUK coordinates

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI/180;
    const dLon = (lon2 - lon1) * Math.PI/180;
    const a =
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) *
        Math.sin(dLon/2) * Math.sin(dLon/2);
    return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))).toFixed(2);
}

document.addEventListener("DOMContentLoaded", () => {
    // Emergency form
    const form = document.getElementById("emergencyForm");
    if (form) {
        form.addEventListener("submit", function(e) {
            e.preventDefault();
            navigator.geolocation.getCurrentPosition(pos => {
                const { latitude, longitude } = pos.coords;
                const dist = calculateDistance(latitude, longitude, CHUK.lat, CHUK.lon);
                const data = {
                    province: form.province.value,
                    district: form.district.value,
                    sector: form.sector.value,
                    cell: form.cell.value,
                    village: form.village.value,
                    coords: `${latitude}, ${longitude}`,
                    distance: dist
                };
                let requests = JSON.parse(localStorage.getItem("requests")) || [];
                requests.push(data);
                localStorage.setItem("requests", JSON.stringify(requests));
                alert("Emergency request submitted!");
                form.reset();
            }, () => alert("Location access denied"));
        });
    }

    // Admin dashboard
    const tableBody = document.querySelector("#requestsTable tbody");
    if (tableBody) {
        const requests = JSON.parse(localStorage.getItem("requests")) || [];
        tableBody.innerHTML = "";
        requests.forEach((req, index) => {
            // Generate the Google Maps URL for directions
            const mapsUrl = `https://www.google.com/maps/dir/${req.coords}/${CHUK.lat},${CHUK.lon}`;
            
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${req.province}</td>
                <td>${req.district}</td>
                <td>${req.sector}</td>
                <td>${req.cell}</td>
                <td>${req.village}</td>
                <td>
                    <a href="${mapsUrl}" target="_blank">Get Directions</a>
                </td>
                <td>${req.distance} km</td>
                <td><button onclick="deleteRequest(${index})">Delete</button></td>
            `;
            tableBody.appendChild(row);
        });
    }
});

function deleteRequest(i){
    let requests = JSON.parse(localStorage.getItem("requests")) || [];
    requests.splice(i, 1);
    localStorage.setItem("requests", JSON.stringify(requests));
    location.reload();
}