import { v4 as uuidv4 } from "uuid";

export interface User {
  id: string;
  phone: string;
  full_name: string;
  role: "PASSENGER" | "DRIVER" | "ADMIN";
}

export interface Driver {
  id: string;
  user_id: string;
  vehicle_type: string;
  current_location: {
    lat: number;
    lng: number;
  };
  is_online: boolean;
}

export interface Ride {
  id: string;
  passenger_id: string;
  driver_id: string | null;
  pickup_location: {
    lat: number;
    lng: number;
  };
  drop_location: {
    lat: number;
    lng: number;
  };
  status: "SEARCHING" | "ACCEPTED" | "STARTED" | "COMPLETED" | "CANCELLED";
  fare: number | null;
  payment_mode: "CASH" | "CARD" | "WALLET";
  otp: string;
  created_at: Date;
}

// Mock data
const mockUsers: User[] = [
  {
    id: "user-1",
    phone: "+1234567890",
    full_name: "John Doe",
    role: "PASSENGER",
  },
];

const mockDrivers: Driver[] = [
  {
    id: "driver-1",
    user_id: "user-2",
    vehicle_type: "AUTO",
    current_location: {
      lat: 12.9716,
      lng: 77.5946,
    },
    is_online: true,
  },
  {
    id: "driver-2",
    user_id: "user-3",
    vehicle_type: "BIKE",
    current_location: {
      lat: 12.9716,
      lng: 77.6046,
    },
    is_online: true,
  },
];

const mockRides: Ride[] = [];

// Helper functions
export const getNearbyDrivers = (
  lat: number,
  lng: number,
  radius: number = 5000,
) => {
  return mockDrivers.filter((driver) => {
    // Simple distance calculation (in a real app, use proper geospatial queries)
    const distance =
      Math.sqrt(
        Math.pow(driver.current_location.lat - lat, 2) +
          Math.pow(driver.current_location.lng - lng, 2),
      ) * 111; // Approximate km

    return distance <= radius / 1000; // Convert meters to km
  });
};

export const createRide = (
  ride: Omit<Ride, "id" | "status" | "otp" | "created_at">,
) => {
  const newRide: Ride = {
    ...ride,
    id: `ride-${uuidv4()}`,
    status: "SEARCHING",
    otp: Math.floor(1000 + Math.random() * 9000).toString(),
    created_at: new Date(),
  };

  mockRides.push(newRide);
  return newRide;
};

export const updateRide = (rideId: string, updates: Partial<Ride>) => {
  const rideIndex = mockRides.findIndex((r) => r.id === rideId);
  if (rideIndex === -1) return null;

  mockRides[rideIndex] = {
    ...mockRides[rideIndex],
    ...updates,
    id: mockRides[rideIndex].id, // Ensure ID doesn't change
  };

  return mockRides[rideIndex];
};

export const getRide = (rideId: string) => {
  return mockRides.find((ride) => ride.id === rideId) || null;
};

export const getDriver = (driverId: string) => {
  return mockDrivers.find((driver) => driver.id === driverId) || null;
};

export const getUser = (userId: string) => {
  return mockUsers.find((user) => user.id === userId) || null;
};
