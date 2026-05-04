import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import type { Student, Route } from "./types";

interface AssignTransportModalProps {
  onClose: () => void;
  onSuccess: () => Promise<void>;
  students: Student[];
}

export default function AssignTransportModal({
  onClose,
  onSuccess,
  students = [],
}: AssignTransportModalProps) {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<number | null>(null);
  const [selectedRoute, setSelectedRoute] = useState<number | null>(null);
  const [selectedPickup, setSelectedPickup] = useState<number | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    axios
      .get<Route[]>(
        "https://transport-backend-murex.vercel.app/transport-assignments/routes",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      )
      .then((res) => {
        console.log("Fetched routes from backend:", res.data);
        setRoutes(res.data || []);
      })
      .catch((err) => console.error(err));
  }, []);

  const selectedRouteObj = useMemo(
    () => routes.find((r) => r.id === selectedRoute) || null,
    [selectedRoute, routes],
  );

  const vehicle = selectedRouteObj?.vehicle?.vehicleNumber ?? "Not Assigned";

  const fee = selectedRouteObj?.transportFee
    ? `TK ${selectedRouteObj.transportFee.amount} (${selectedRouteObj.transportFee.billingCycle})`
    : "Not Configured";

  const pickupPoints =
    selectedRouteObj?.pickupPoints?.map((p) => ({ id: p.id, name: p.name })) ||
    [];

  const handleAssign = async () => {
    if (!selectedStudent || !selectedRoute || !selectedPickup) {
      alert("Please select student, route, and pickup point");
      return;
    }
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "https://transport-backend-murex.vercel.app/transport-assignments/assign",
        {
          studentId: selectedStudent,
          routeId: selectedRoute,
          pickupPointId: selectedPickup,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      alert("Transport assigned successfully");
      await onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      alert("Failed to assign transport");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl w-125 p-6">
        <h3 className="font-semibold text-lg mb-4">Assign Transport</h3>

        <div className="space-y-4">
          <select
            className="w-full border rounded-lg px-3 py-2"
            value={selectedStudent || ""}
            onChange={(e) => setSelectedStudent(Number(e.target.value))}
          >
            <option value="">Select Student</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.firstName} {s.lastName || ""}
              </option>
            ))}
          </select>

          <select
            className="w-full border rounded-lg px-3 py-2"
            value={selectedRoute || ""}
            onChange={(e) => {
              setSelectedRoute(Number(e.target.value));
              setSelectedPickup(null);
            }}
          >
            <option value="">Select Route</option>
            {routes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.routeName}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={vehicle}
            readOnly
            className="w-full border rounded-lg px-3 py-2 bg-gray-100"
          />

          <input
            type="text"
            value={fee}
            readOnly
            className="w-full border rounded-lg px-3 py-2 bg-gray-100"
          />

          <select
            className="w-full border rounded-lg px-3 py-2"
            value={selectedPickup || ""}
            onChange={(e) => setSelectedPickup(Number(e.target.value))}
            disabled={!selectedRoute || pickupPoints.length === 0}
          >
            <option value="">Select Pickup Point</option>
            {pickupPoints.map((p) => (
              <option key={p?.id} value={p?.id}>
                {p?.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 border rounded-lg">
            Cancel
          </button>
          <button
            onClick={handleAssign}
            className="px-4 py-2 bg-black text-white rounded-lg"
          >
            Assign
          </button>
        </div>
      </div>
    </div>
  );
}
