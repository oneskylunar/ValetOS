"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Smartphone, ShieldCheck, ArrowRight, ArrowLeft } from "lucide-react";
import Footer from "../components/Footer";
import InfoCard from "../components/InfoCard";
import StatusBadge from "../components/StatusBadge";
import { DEFAULT_VALET_SESSION, STORAGE_KEYS } from "@/app/lib/parkingData";
import { api } from "@/app/lib/api";
import { fadeUp, EASE_PREMIUM } from "@/app/lib/motion";

export default function ParkingStatusPage() {
  const router = useRouter();

  /**
   * Session state and real-time backend synchronization:
   * 1. Initializes session from sessionStorage if available, falling back to DEFAULT_VALET_SESSION.
   * 2. Queries Express backend API (/vehicles?plate=...) to fetch live assigned valet, floor, and spot.
   * 3. Seamlessly keeps offline fallback if the backend is unreachable.
   */
  const [session, setSession] = useState(() => {
    if (typeof window !== "undefined") {
      const storedVehicle = sessionStorage.getItem(STORAGE_KEYS.VEHICLE_NUMBER);
      const storedPhone = sessionStorage.getItem(STORAGE_KEYS.PHONE);
      if (storedVehicle || storedPhone) {
        return {
          ...DEFAULT_VALET_SESSION,
          vehicleNumber: storedVehicle || DEFAULT_VALET_SESSION.vehicleNumber,
          phone: storedPhone || DEFAULT_VALET_SESSION.phone,
        };
      }
    }
    return DEFAULT_VALET_SESSION;
  });

  useEffect(() => {
    const storedVehicle = typeof window !== "undefined" ? sessionStorage.getItem(STORAGE_KEYS.VEHICLE_NUMBER) : null;
    if (storedVehicle) {
      api.getVehicleByPlate(storedVehicle).then((veh) => {
        if (veh) {
          setSession((prev) => ({
            ...prev,
            vehicleNumber: veh.plate,
            valetName: veh.valetName || prev.valetName,
            valetId: veh.valetId || prev.valetId,
            floor: veh.floor || prev.floor,
            slot: veh.spotNumber || prev.slot,
            status: veh.status === "parked" ? "Vehicle Parked" : veh.status,
          }));
        }
      });
    }
  }, []);

  const handleRetrieveCar = () => {
    router.push("/retrieve-verify");
  };

  return (
    <main className="min-h-screen bg-bg0 flex flex-col">
      {/* Header */}
      <motion.header
        className="px-6 py-5"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: EASE_PREMIUM }}
      >
        <Link href="/home" className="flex items-center gap-2 text-bg1/70 hover:text-bg1 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm font-medium">Back</span>
        </Link>
      </motion.header>

      {/* Main Content */}
      <div className="flex-1 px-6 pb-8">
        <div className="max-w-sm mx-auto">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-6"
          >
            {/* Heading */}
            <div className="text-center">
              <h1 className="text-2xl font-bold text-bg1 mb-2">Parking Status</h1>
              <p className="text-sm text-bg1/60">Your vehicle is safely parked</p>
            </div>

            {/* Vehicle Card */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="bg-white/50 border border-bg1/10 rounded-2xl p-6"
            >
              <div className="flex items-center justify-center mb-4">
                <div className="w-16 h-16 rounded-full bg-fg0/10 flex items-center justify-center">
                  <Smartphone className="w-8 h-8 text-fg0" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-bg1 text-center tracking-wider">
                {session.vehicleNumber}
              </h2>
            </motion.div>

            {/* Status Badge */}
            <div className="flex justify-center">
              <StatusBadge status={session.status} accent />
            </div>

            {/* Info Cards */}
            <div className="flex flex-col gap-3">
              <InfoCard
                icon={ShieldCheck}
                label="Valet Driver"
                value={session.valetName}
              />
              <InfoCard
                icon={ShieldCheck}
                label="Employee ID"
                value={session.valetId}
              />
              <InfoCard
                icon={ShieldCheck}
                label="Parking Location"
                value={
                  <div>
                    <div>{session.location}</div>
                    <div className="text-sm text-bg1/60">{session.floor} - Slot {session.slot}</div>
                  </div>
                }
              />
              <InfoCard
                icon={ShieldCheck}
                label="Last Updated"
                value={session.lastUpdated}
                accent
              />
            </div>

            {/* Retrieve Button */}
            <motion.button
              onClick={handleRetrieveCar}
              variants={fadeUp}
              className="w-full group relative px-8 py-3.5 text-base font-bold text-bg0 bg-bg1 hover:bg-fg1 transition-all duration-300 shadow-lg hover:-translate-y-1 hover:shadow-[0_8px_30px_-4px_rgba(31,27,22,0.3)] active:scale-[0.98] active:shadow-sm rounded-full flex items-center justify-center gap-2"
            >
              <span>Retrieve Car</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <Footer />
    </main>
  );
}
