
/* =========================================
   1. IMPORTS
========================================= */

import "./style.css";
import "ol/ol.css";

import OlMap from "ol/Map";
import View from "ol/View";
import TileLayer from "ol/layer/Tile";
import VectorLayer from "ol/layer/Vector";
import OSM from "ol/source/OSM";
import VectorSource from "ol/source/Vector";
import GeoJSON from "ol/format/GeoJSON";
import Feature from "ol/Feature";
import Point from "ol/geom/Point";
import { fromLonLat, toLonLat } from "ol/proj";
import { Style, Circle, Fill, Stroke, Text } from "ol/style";


/* =========================================
   2. API AND HTML ELEMENTS
========================================= */

const API_URL = "http://localhost:5000/api/fuel-services";

const totalFacilities = document.getElementById("totalFacilities");
const fuelStations = document.getElementById("fuelStations");
const repairShops = document.getElementById("repairShops");
const tyreShops = document.getElementById("tyreShops");

const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");

const visibleCount = document.getElementById("visibleCount");
const facilityDetails = document.getElementById("facilityDetails");

const resetFiltersButton = document.getElementById("resetFilters");
const resetViewButton = document.getElementById("resetView");
const refreshDataButton = document.getElementById("refreshData");

const categoryCheckboxes = document.querySelectorAll(".category-filter");


/* =========================================
   3. MAP SETTINGS
========================================= */

// Create a source for facility locations
const facilitySource = new VectorSource();

// Create a layer for facility markers
const facilityLayer = new VectorLayer({
    source: facilitySource,
    style: facilityStyle
});

// Create the map
const map = new OlMap({

    target: "map",

    layers: [

        // OpenStreetMap background
        new TileLayer({
            source: new OSM()
        }),

        // Facility marker layer
        facilityLayer

    ],

    view: new View({

        // Initial map centre: Islamabad
        center: fromLonLat([73.10, 33.60]),

        zoom: 11,

        minZoom: 9,
        maxZoom: 19

    })

});


/* =========================================
   4. STORE FACILITY DATA
========================================= */

let allFacilities = [];


/* =========================================
   5. FACILITY CATEGORY
========================================= */

function getCategory(facility) {

    const amenity = facility.amenity;
    const shop = facility.shop;

    if (amenity === "fuel") {
        return "fuel";
    }

    if (amenity === "car_wash") {
        return "car_wash";
    }

    if (shop === "car_repair") {
        return "car_repair";
    }

    if (shop === "tyres") {
        return "tyres";
    }

    return "other";
}


/* =========================================
   6. MARKER COLOURS
========================================= */

function getCategoryColor(category) {

    const colors = {

        fuel: "#20b887",

        car_repair: "#f0a43b",

        car_wash: "#4b9de8",

        tyres: "#a17be8",

        other: "#8290a3"

    };

    return colors[category] || colors.other;
}


/* =========================================
   7. MAP MARKER STYLE
========================================= */

function facilityStyle(feature) {

    const category = feature.get("category");

    const color = getCategoryColor(category);

    return new Style({

        image: new Circle({

            radius: 7,

            fill: new Fill({
                color: color
            }),

            stroke: new Stroke({
                color: "#ffffff",
                width: 2
            })

        })

    });

}


/* =========================================
   8. LOAD DATA FROM BACKEND
========================================= */

async function loadFacilities() {

    refreshDataButton.disabled = true;
    refreshDataButton.textContent = "Loading...";

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to connect to the backend API.");
        }

        const geojsonData = await response.json();

        // Convert GeoJSON into OpenLayers features
        const features = new GeoJSON().readFeatures(geojsonData, {

            dataProjection: "EPSG:4326",

            featureProjection: "EPSG:3857"

        });

        // Store all facilities
        allFacilities = features;

        // Add category information to every feature
        allFacilities.forEach((feature) => {

            const category = getCategory(feature.getProperties());

            feature.set("category", category);

        });

        // Update statistics
        updateStatistics();

        // Apply current search and filters
        applyFilters();

        // Zoom to the study area
        zoomToFacilities();

        console.log("Facilities loaded successfully:", allFacilities.length);

    } catch (error) {

        console.error("Data loading error:", error);

        facilityDetails.innerHTML = `
            <div class="empty-details">
                <div class="empty-icon">⚠</div>
                <h4>Unable to load facilities</h4>
                <p>
                    Please make sure your backend server is running
                    at http://localhost:5000.
                </p>
            </div>
        `;

        totalFacilities.textContent = "0";
        fuelStations.textContent = "0";
        repairShops.textContent = "0";
        tyreShops.textContent = "0";
        visibleCount.textContent = "0";

    } finally {

        refreshDataButton.disabled = false;
        refreshDataButton.innerHTML = "↻ <span>Refresh data</span>";

    }

}


/* =========================================
   9. UPDATE STATISTICS
========================================= */

function updateStatistics() {

    const total = allFacilities.length;

    const fuel = allFacilities.filter(feature =>
        feature.get("category") === "fuel"
    ).length;

    const repair = allFacilities.filter(feature =>
        feature.get("category") === "car_repair"
    ).length;

    const tyres = allFacilities.filter(feature =>
        feature.get("category") === "tyres"
    ).length;

    totalFacilities.textContent = total;

    fuelStations.textContent = fuel;

    repairShops.textContent = repair;

    tyreShops.textContent = tyres;

}


/* =========================================
   10. APPLY SEARCH AND FILTERS
========================================= */

function applyFilters() {

    const searchText = searchInput.value.toLowerCase().trim();

    // Find selected categories
    const selectedCategories = [];

    categoryCheckboxes.forEach((checkbox) => {

        if (checkbox.checked) {
            selectedCategories.push(checkbox.value);
        }

    });

    // Filter facilities
    const filteredFacilities = allFacilities.filter((feature) => {

        const properties = feature.getProperties();

        const name = String(properties.name || "").toLowerCase();

        const brand = String(properties.brand || "").toLowerCase();

        const operator = String(properties.operator || "").toLowerCase();

        const category = properties.category;

        // Search by name, brand or operator
        const matchesSearch =
            name.includes(searchText) ||
            brand.includes(searchText) ||
            operator.includes(searchText);

        // Check selected category
        const matchesCategory =
            selectedCategories.includes(category);

        return matchesSearch && matchesCategory;

    });

    // Update map markers
    facilitySource.clear();

    facilitySource.addFeatures(filteredFacilities);

    // Update displayed count
    visibleCount.textContent = filteredFacilities.length;

}


/* =========================================
   11. SEARCH EVENTS
========================================= */

searchInput.addEventListener("input", () => {

    clearSearch.style.display =
        searchInput.value.length > 0 ? "block" : "none";

    applyFilters();

});


clearSearch.addEventListener("click", () => {

    searchInput.value = "";

    clearSearch.style.display = "none";

    applyFilters();

});


/* =========================================
   12. CATEGORY FILTER EVENTS
========================================= */

categoryCheckboxes.forEach((checkbox) => {

    checkbox.addEventListener("change", () => {

        applyFilters();

    });

});


/* =========================================
   13. RESET FILTERS
========================================= */

resetFiltersButton.addEventListener("click", () => {

    searchInput.value = "";

    clearSearch.style.display = "none";

    categoryCheckboxes.forEach((checkbox) => {

        checkbox.checked = true;

    });

    applyFilters();

});


/* =========================================
   14. RESET MAP VIEW
========================================= */

function zoomToFacilities() {

    if (allFacilities.length === 0) {
        return;
    }

    const extent = facilitySource.getExtent();

    if (extent && extent.every(Number.isFinite)) {

        map.getView().fit(extent, {

            padding: [70, 70, 70, 70],

            maxZoom: 15,

            duration: 700

        });

    }

}


resetViewButton.addEventListener("click", () => {

    zoomToFacilities();

});


/* =========================================
   15. HTML TEXT SECURITY
========================================= */

function escapeHTML(value) {

    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

}


/* =========================================
   16. FACILITY DETAILS
========================================= */

function showFacilityDetails(feature) {

    const properties = feature.getProperties();

    const name = properties.name || "Unnamed facility";

    const brand = properties.brand || "Not available";

    const operator = properties.operator || "Not available";

    const amenity = properties.amenity || "Not specified";

    const shop = properties.shop || "Not specified";

    const category = properties.category;

    const osmId = properties.osm_id || "Not available";

    // Get geographic coordinates
    const coordinates = feature.getGeometry().getCoordinates();

    const longitudeLatitude = toLonLat(coordinates);

    const longitude = longitudeLatitude[0].toFixed(6);

    const latitude = longitudeLatitude[1].toFixed(6);

    // Category information
    const categoryNames = {

        fuel: "Petrol Station",

        car_repair: "Car Repair Shop",

        car_wash: "Car Wash",

        tyres: "Tyre Shop"

    };

    const categoryIcons = {

        fuel: "⛽",

        car_repair: "🔧",

        car_wash: "🚗",

        tyres: "◉"

    };

    const categoryName =
        categoryNames[category] || "Other Facility";

    const categoryIcon =
        categoryIcons[category] || "📍";


    facilityDetails.innerHTML = `

        <div class="detail-card">

            <div class="detail-icon">
                ${categoryIcon}
            </div>

            <div class="detail-content">

                <h4>${escapeHTML(name)}</h4>

                <p>
                    <strong>Category:</strong>
                    ${escapeHTML(categoryName)}
                </p>

                <p>
                    <strong>Brand:</strong>
                    ${escapeHTML(brand)}
                </p>

                <p>
                    <strong>Operator:</strong>
                    ${escapeHTML(operator)}
                </p>

                <p>
                    <strong>Amenity:</strong>
                    ${escapeHTML(amenity)}
                </p>

                <p>
                    <strong>Shop type:</strong>
                    ${escapeHTML(shop)}
                </p>

                <p>
                    <strong>Latitude:</strong>
                    ${latitude}
                </p>

                <p>
                    <strong>Longitude:</strong>
                    ${longitude}
                </p>

                <p>
                    <strong>OSM ID:</strong>
                    ${escapeHTML(osmId)}
                </p>

                <span class="detail-tag">
                    ${escapeHTML(categoryName)}
                </span>

            </div>

        </div>

    `;

}


/* =========================================
   17. MAP CLICK EVENT
========================================= */

map.on("singleclick", (event) => {

    const clickedFeatures = [];

    map.forEachFeatureAtPixel(event.pixel, (feature) => {

        clickedFeatures.push(feature);

    }, {

        layerFilter: (layer) => layer === facilityLayer

    });

    if (clickedFeatures.length > 0) {

        // Show the first matching facility
        showFacilityDetails(clickedFeatures[0]);

    }

});


/* =========================================
   18. REFRESH DATA BUTTON
========================================= */

refreshDataButton.addEventListener("click", () => {

    loadFacilities();

});


/* =========================================
   19. START APPLICATION
========================================= */

loadFacilities();

console.log("Islamabad Fuel Services Explorer started successfully.");
