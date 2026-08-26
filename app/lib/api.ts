/**
 * ValetOS Backend REST API Client
 *
 * Provides typed helpers connecting the Next.js frontend to the Express backend (default: http://localhost:4000).
 * Features:
 * - Health check, parking spot occupancy, vehicle lookup by plate, and retrieval pickup creation
 * - Graceful fallback returning null on network error so frontend remains functional offline
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

/**
 * Backend Data Models & Response Types
 * Represents the schemas returned by the Express server controllers.
 */
interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface ApiSpot {
  id: string;
  number: string;
  floor: string;
  status: "available" | "occupied";
  vehicleId?: string;
  qrCode: string;
}

export interface ApiVehicle {
  id: string;
  plate: string;
  brand: string;
  model: string;
  color: string;
  customerId: string;
  customerName: string;
  valetId: string;
  valetName: string;
  spotId: string;
  spotNumber: string;
  floor: string;
  qrCode: string;
  parkedAt: string;
  images: string[];
  status: string;
}

export interface ApiPickupRequest {
  id: string;
  vehicleId: string;
  plate: string;
  customerId: string;
  customerName: string;
  spotId: string;
  spotNumber: string;
  valetId: string;
  valetName: string;
  status: "Requested" | "Assigned" | "Retrieving" | "Delivered";
  requestedAt: string;
  estimatedReadyAt: string;
}

/**
 * Generic Fetch Wrapper
 * Handles JSON parsing and error handling, returning null if backend is offline or unresponsive.
 */
async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!res.ok) {
      return null;
    }

    const json: ApiResponse<T> = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

/**
 * API Client Methods
 * High-level functions for checking health, querying dashboard metrics,
 * searching spots/vehicles, and triggering vehicle retrieval requests.
 */
export const api = {
  // Check health
  async checkHealth(): Promise<boolean> {
    const res = await request<{ status: string }>("/health");
    return res !== null;
  },

  // Dashboard metrics
  async getDashboard() {
    return request<{
      occupancy: { totalSpots: number; occupiedSpots: number; availableSpots: number; occupancyRate: number };
      vehicles: { parked: number; inRetrieval: number; deliveredToday: number; totalToday: number };
      valets: { total: number; active: number; idle: number };
    }>("/dashboard");
  },

  // Spots
  async getSpots(floor?: string) {
    const query = floor ? `?floor=${encodeURIComponent(floor)}` : "";
    return request<{ total: number; spots: ApiSpot[] }>(`/spots${query}`);
  },

  // Vehicles
  async getVehicles(query?: { plate?: string; status?: string }) {
    const params = new URLSearchParams();
    if (query?.plate) params.set("plate", query.plate);
    if (query?.status) params.set("status", query.status);
    const qs = params.toString() ? `?${params.toString()}` : "";
    return request<{ total: number; vehicles: ApiVehicle[] }>(`/vehicles${qs}`);
  },

  // Find vehicle by plate
  async getVehicleByPlate(plate: string): Promise<ApiVehicle | null> {
    const data = await this.getVehicles({ plate });
    if (data?.vehicles?.length) {
      return data.vehicles.find((v) => v.plate.toUpperCase() === plate.toUpperCase()) || data.vehicles[0];
    }
    return null;
  },

  // Request pickup
  async createPickup(vehicleId: string): Promise<ApiPickupRequest | null> {
    return request<ApiPickupRequest>("/pickup", {
      method: "POST",
      body: JSON.stringify({ vehicleId }),
    });
  },

  // Get active pickup requests
  async getPickupRequests() {
    return request<{ total: number; requests: ApiPickupRequest[] }>("/pickup");
  },
};
