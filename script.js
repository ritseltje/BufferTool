// ----------------------------
// Initialize map
// ----------------------------

const map = L.map('map').setView([52.1, 5.3], 8);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// ----------------------------
// Feature group
// ----------------------------

const drawnItems = new L.FeatureGroup();
map.addLayer(drawnItems);

let drawnPolygon = null;

// ----------------------------
// Drawing controls
// ----------------------------

const drawControl = new L.Control.Draw({

    draw: {

        polygon: true,

        polyline: false,
        rectangle: false,
        circle: false,
        marker: false,
        circlemarker: false

    },

    edit: {
        featureGroup: drawnItems,
        edit: true,
        remove: true
    }

});

map.addControl(drawControl);

// ----------------------------
// Store polygon
// ----------------------------

map.on(L.Draw.Event.CREATED, function (e) {

    drawnItems.clearLayers();

    drawnPolygon = e.layer;

    drawnItems.addLayer(drawnPolygon);

    document.getElementById("status").innerHTML =
        "Polygon ready.";
});

// ----------------------------
// Download button
// ----------------------------

document.getElementById("downloadBtn").addEventListener("click", function () {

    if (!drawnPolygon) {

        alert("Please draw a polygon first.");

        return;
    }

    createCircleShapefile();

});

// ----------------------------
// Main function
// ----------------------------

function createCircleShapefile() {

    const geojson = drawnPolygon.toGeoJSON();

    const centroid = turf.centroid(geojson);

    const lon = centroid.geometry.coordinates[0];
    const lat = centroid.geometry.coordinates[1];

    // Convert to RD New

    const rd = proj4("EPSG:4326", "EPSG:28992", [lon, lat]);

    const centerX = rd[0];
    const centerY = rd[1];

    // Circle parameters

    const radius = 1000; // metres

    const vertices = 64;

    let ring = [];

    for (let i = 0; i < vertices; i++) {

        const angle = (2 * Math.PI * i) / vertices;

        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);

        ring.push([x, y]);

    }

    ring.push(ring[0]);

    // Create GeoJSON in RD New

    const circleGeoJSON = {

        type: "FeatureCollection",

        features: [

            {

                type: "Feature",

                properties: {

                    radius_m: 1000

                },

                geometry: {

                    type: "Polygon",

                    coordinates: [ring]

                }

            }

        ]

    };

    // Export

    shpwrite.download(circleGeoJSON, {

        folder: "RDNEW_Circle",

        filename: "RDNEW_1km_Circle",

        types: {

            polygon: "Circle"

        }

    });

    document.getElementById("status").innerHTML =
        "Shapefile downloaded.";

}