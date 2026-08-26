export interface ValetCustomerSession {
  phone: string;
  vehicleNumber: string;
  customerName: string;
  valetName: string;
  valetId: string;
  status: string;
  location: string;
  floor: string;
  slot: string;
  lastUpdated: string;
}

export interface SelfParkingSession {
  vehicleNumber: string;
  vehicleType: string;
  spot: string;
  floor: string;
  location: string;
  checkInTime: string;
  status: string;
  session: string;
}

export interface TimelineStep {
  id: string;
  label: string;
  timestamp?: string;
}

export const DEMO_OTP = "123456";

export const DEFAULT_VALET_SESSION: ValetCustomerSession = {
  phone: "9876543210",
  vehicleNumber: "KA 01 AB 1234",
  customerName: "Arya",
  valetName: "Rahul Sharma",
  valetId: "EMP-004",
  status: "Vehicle Parked",
  location: "Phoenix Mall",
  floor: "Basement 1",
  slot: "B12",
  lastUpdated: "2 minutes ago",
};

export const DEFAULT_SELF_PARKING: SelfParkingSession = {
  vehicleNumber: "DL 01 AB 1234",
  vehicleType: "Sedan",
  spot: "A-12",
  floor: "Ground Floor",
  location: "Phoenix Mall",
  checkInTime: new Date(Date.now() - 84 * 60 * 1000).toISOString(),
  status: "Occupied",
  session: "Active",
};

export const RETRIEVAL_TIMELINE_STEPS: TimelineStep[] = [
  { id: "requested", label: "Retrieval requested" },
  { id: "assigned", label: "Request assigned to Rahul Sharma" },
  { id: "walking", label: "Valet walking to vehicle" },
  { id: "picked", label: "Vehicle picked up" },
  { id: "driving", label: "Driving toward valet gate" },
  { id: "arrived", label: "Vehicle arrived at valet gate" },
];

export const STORAGE_KEYS = {
  PHONE: "valetos.session.phone",
  VEHICLE_NUMBER: "valetos.session.vehicleNumber",
  PARKING_MODE: "valetos.session.mode", // 'valet' | 'self'
  SELF_PHONE: "valetos.self-parking.phone",
  SELF_VEHICLE: "valetos.self-parking.vehicleNumber",
};
