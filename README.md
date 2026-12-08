
# Islamabad Expressway Fuel Services Explorer

### A WebGIS Application for Mapping and Exploring Fuel and Automotive Services

## Project Overview

Islamabad Expressway Fuel Services Explorer is a WebGIS application developed to identify, visualize, and explore petrol stations and automotive service facilities located within a 500-metre corridor along Islamabad Expressway.

The application integrates geospatial data, spatial database management, backend API development, and interactive web mapping to provide an accessible platform for exploring nearby fuel and automotive services.

## Study Area

- Location: Islamabad, Pakistan
- Route: Zero Point to T-Chowk
- Study corridor: 500 metres on both sides of the expressway
- Selected facilities: 26

## Key Features

- Interactive web-based map.
- Visualization of petrol stations and automotive facilities.
- Search facilities by name, brand, and operator.
- Category-based filtering.
- Facility statistics and information.
- Interactive facility markers and details.
- Spatial data management using PostGIS.
- GeoJSON-based API integration.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Web Mapping | OpenLayers |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Spatial Extension | PostGIS |
| Data Format | GeoJSON |
| Base Map | OpenStreetMap |

## Facility Categories

The application includes the following categories:

1. Petrol Stations
2. Car Repair Shops
3. Car Wash Facilities
4. Tyre Shops

## Project Structure

```text
Islamabad-Expressway-Fuel-Services-Explorer/
│
├── backend/
│   ├── server.js
│   ├── database.js
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── index.html
│   ├── main.js
│   ├── style.css
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/Islamabad-Expressway-Fuel-Services-Explorer.git
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the backend folder:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=islamabad_expressway_fuel_services
DB_USER=postgres
DB_PASSWORD=your_password
```

Replace `your_password` with your PostgreSQL password.

Start the backend:

```bash
npx nodemon server.js
```

The backend will run at:

http://localhost:5000

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL provided by Vite, normally:

http://localhost:5173

## Database Requirements

The project uses PostgreSQL with the PostGIS extension.

Required database:

`islamabad_expressway_fuel_services`

Required table:

`public.expressway_fuel_services_500m`

The backend retrieves facility information and geometries from PostGIS and delivers the results through a GeoJSON API.

**Note:** The database itself is not included in this repository. The required database table must be created and populated separately.

## API Endpoints

| Endpoint | Description |
|---|---|
| `/` | Backend status |
| `/api/database-test` | Database connection test |
| `/api/fuel-services` | Retrieve fuel and automotive facilities as GeoJSON |

## Data and Acknowledgements

OpenStreetMap provides the underlying geographic data used in this project.

Base map tiles are provided by OpenStreetMap contributors.

## Project Purpose

This project demonstrates the application of WebGIS technologies, spatial databases, geospatial analysis, and interactive mapping for location-based service exploration.

---

**Developed as an academic WebGIS project.**
