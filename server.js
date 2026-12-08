
const express = require("express");
const cors = require("cors");
const pool = require("./database");

// Create Express application
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Server port
const PORT = 5000;


// ==========================================
// API 1: Backend Status
// ==========================================

app.get("/", (req, res) => {
    res.json({
        message: "Welcome to Islamabad Expressway Fuel Services Explorer API",
        status: "Backend is running successfully"
    });
});


// ==========================================
// API 2: Database Connection Test
// ==========================================

app.get("/api/database-test", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT PostGIS_Full_Version() AS postgis_version"
        );

        res.json({
            message: "Database connected successfully",
            postgis: result.rows[0].postgis_version
        });

    } catch (error) {
        console.error("Database test error:", error.message);

        res.status(500).json({
            message: "Database connection failed",
            error: error.message
        });
    }
});


// ==========================================
// API 3: Get All Fuel Services
// ==========================================

app.get("/api/fuel-services", async (req, res) => {
    try {

        // SQL query to retrieve facility information
        const query = `
            SELECT
                id,
                name,
                amenity,
                shop,
                brand,
                operator,
                "@id",
                ST_AsGeoJSON(geom)::json AS geometry
            FROM public.expressway_fuel_services_500m
            WHERE geom IS NOT NULL
            ORDER BY name;
        `;

        // Execute database query
        const result = await pool.query(query);

        // Convert database records into GeoJSON features
        const features = result.rows.map((facility) => {

            return {
                type: "Feature",

                geometry: facility.geometry,

                properties: {
                    id: facility.id,
                    name: facility.name,
                    amenity: facility.amenity,
                    shop: facility.shop,
                    brand: facility.brand,
                    operator: facility.operator,
                    osm_id: facility["@id"]
                }
            };

        });

        // Send GeoJSON response
        res.json({
            type: "FeatureCollection",
            totalFeatures: features.length,
            features: features
        });

    } catch (error) {

        console.error("Fuel services API error:", error.message);

        res.status(500).json({
            message: "Unable to retrieve fuel services",
            error: error.message
        });

    }
});


// ==========================================
// Start Backend Server
// ==========================================

app.listen(PORT, () => {
    console.log("----------------------------------------");
    console.log("Islamabad Expressway Fuel Services Explorer");
    console.log("----------------------------------------");
    console.log(`Server running at http://localhost:${PORT}`);
    console.log("Backend is ready!");
});
