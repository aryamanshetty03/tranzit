CREATE EXTENSION IF NOT EXISTS postgis;

CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    phone VARCHAR(15) UNIQUE NOT NULL,
    full_name VARCHAR(100),
    email VARCHAR(100),
    role VARCHAR(20) CHECK (role IN ('PASSENGER', 'DRIVER', 'ADMIN')),
    wallet_balance NUMERIC(10, 2) DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE drivers (
    driver_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id),
    vehicle_type VARCHAR(20) CHECK (vehicle_type IN ('AUTO', 'BIKE', 'CAB', 'BUS')),
    vehicle_number VARCHAR(20) UNIQUE,
    license_number VARCHAR(50),
    is_online BOOLEAN DEFAULT FALSE,
    current_location GEOGRAPHY(POINT, 4326),
    subscription_expiry TIMESTAMP,
    rating NUMERIC(2, 1) DEFAULT 5.0
);

CREATE TABLE rides (
    ride_id BIGSERIAL PRIMARY KEY,
    passenger_id INT REFERENCES users(user_id),
    driver_id INT REFERENCES drivers(driver_id),
    pickup_lat NUMERIC(10, 6),
    pickup_lng NUMERIC(10, 6),
    drop_lat NUMERIC(10, 6),
    drop_lng NUMERIC(10, 6),
    status VARCHAR(20) CHECK (status IN ('SEARCHING', 'ACCEPTED', 'STARTED', 'COMPLETED', 'CANCELLED')),
    fare NUMERIC(10, 2),
    payment_mode VARCHAR(20) CHECK (payment_mode IN ('CASH', 'WALLET', 'UPI')),
    otp VARCHAR(4),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE bus_routes (
    route_id SERIAL PRIMARY KEY,
    route_number VARCHAR(10),
    origin VARCHAR(100),
    destination VARCHAR(100),
    stops JSONB
);

-- Geospatial index for fast nearby queries
CREATE INDEX IF NOT EXISTS idx_drivers_location ON drivers USING GIST (current_location);

-- RPC function: update driver location via PostgREST
CREATE OR REPLACE FUNCTION update_driver_location(
  p_driver_id INT,
  p_lat DOUBLE PRECISION,
  p_lng DOUBLE PRECISION,
  p_is_online BOOLEAN
) RETURNS VOID AS $$
BEGIN
  UPDATE drivers SET
    current_location = ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::geography,
    is_online = COALESCE(p_is_online, is_online)
  WHERE driver_id = p_driver_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RPC function: find nearby drivers
CREATE OR REPLACE FUNCTION find_nearby_drivers(
  p_lat DOUBLE PRECISION,
  p_lng DOUBLE PRECISION,
  p_radius DOUBLE PRECISION
) RETURNS TABLE (
  driver_id INT,
  vehicle_type VARCHAR,
  distance DOUBLE PRECISION
) AS $$
  SELECT d.driver_id, d.vehicle_type,
         ST_Distance(d.current_location, ST_MakePoint(p_lng, p_lat)::geography) AS distance
  FROM drivers d
  WHERE d.is_online = TRUE
    AND ST_DWithin(d.current_location, ST_MakePoint(p_lng, p_lat)::geography, p_radius)
  ORDER BY distance ASC;
$$ LANGUAGE sql SECURITY DEFINER;
