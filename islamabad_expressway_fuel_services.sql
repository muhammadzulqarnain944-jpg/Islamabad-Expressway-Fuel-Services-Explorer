
-- STEP 1: Add primary key if it does not already exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.table_constraints
        WHERE table_schema = 'public'
          AND table_name = 'expressway_route_utm'
          AND constraint_type = 'PRIMARY KEY'
    ) THEN
        ALTER TABLE public.expressway_route_utm
        ADD COLUMN id SERIAL PRIMARY KEY;
    END IF;
END $$;


-- STEP 2: Create spatial index if missing
CREATE INDEX IF NOT EXISTS expressway_route_utm_gix
ON public.expressway_route_utm
USING GIST (geom);


-- STEP 3: Verify route geometry
SELECT
    id,
    GeometryType(geom) AS geometry_type,
    ST_SRID(geom) AS srid,
    ST_IsValid(geom) AS is_valid,
    ROUND(ST_Length(geom)::numeric, 2) AS length_metres
FROM public.expressway_route_utm;


-- STEP 4: Verify table structure
SELECT
    column_name,
    data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'expressway_route_utm'
ORDER BY ordinal_position;


-- STEP 5: Verify spatial index
SELECT
    indexname,
    indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename = 'expressway_route_utm';

  SELECT
    GeometryType(geom) AS geometry_type,
    ST_SRID(geom) AS srid,
    ST_IsValid(geom) AS is_valid,
    ROUND(ST_Length(geom)::numeric, 2) AS length_metres,
    ST_NumGeometries(geom) AS number_of_segments
FROM public.expressway_route_utm;


CREATE TABLE public.expressway_buffer AS
SELECT
    1 AS id,
    ST_Multi(
        ST_Buffer(geom, 500)
    )::geometry(MultiPolygon, 32643) AS geom
FROM public.expressway_route_utm;

ALTER TABLE public.expressway_buffer
ADD PRIMARY KEY (id);

CREATE INDEX expressway_buffer_gix
ON public.expressway_buffer
USING GIST (geom);


