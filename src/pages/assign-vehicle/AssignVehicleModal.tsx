/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from "react";
import { Button } from "../../components/ui/button";
import { Dialog } from "../../components/ui/dialog";
import { Select } from "../../components/ui/select";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type OptionRoute = { id: number; routeName: string };
type OptionVehicle = { id: number; vehicleNumber: string; driverName: string };

export default function AssignVehicleModal({
  open,
  onClose,
  onSuccess,
}: Props) {
  const [routes, setRoutes] = useState<OptionRoute[]>([]);
  const [vehicles, setVehicles] = useState<OptionVehicle[]>([]);
  const [routeId, setRouteId] = useState<number | "">("");
  const [vehicleId, setVehicleId] = useState<number | "">("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    const fetchOptions = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          alert("No token found. Please login again.");
          setRoutes([]);
          setVehicles([]);
          return;
        }

        const res = await fetch(
          "https://transport-backend-murex.vercel.app/vehicle-assignments/options",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        if (!res.ok) {
          const contentType = res.headers.get("content-type") || "";
          const payload = contentType.includes("application/json")
            ? await res.json().catch(() => ({}))
            : await res.text().catch(() => "");

          const message =
            typeof payload === "object" && payload
              ? (payload as any).message || (payload as any).error
              : payload;

          throw new Error(message || "Unauthorized");
        }

        const data = await res.json().catch(() => ({}));

        setRoutes(Array.isArray(data?.routes) ? data.routes : []);
        setVehicles(Array.isArray(data?.vehicles) ? data.vehicles : []);
      } catch (err: any) {
        console.error(err);
        alert(err?.message || "Failed to load options");
        setRoutes([]);
        setVehicles([]);
      }
    };

    fetchOptions();
  }, [open]);

  const handleAssign = async () => {
    if (routeId === "" || vehicleId === "") {
      alert("Please select both a route and a vehicle");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("No token found. Please login again.");
        return;
      }

      const res = await fetch(
        "https://transport-backend-murex.vercel.app/vehicle-assignments",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ routeId, vehicleId }),
        },
      );

      if (!res.ok) {
        const contentType = res.headers.get("content-type") || "";
        const payload = contentType.includes("application/json")
          ? await res.json().catch(() => ({}))
          : await res.text().catch(() => "");

        const message =
          typeof payload === "object" && payload
            ? (payload as any).message || (payload as any).error
            : payload;

        throw new Error(message || "Failed to assign vehicle");
      }

      onSuccess();
      onClose();
      setRouteId("");
      setVehicleId("");
    } catch (err: any) {
      console.error(err);
      alert(err?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title="Assign Vehicle">
      <div className="space-y-4">
        <Select
          value={routeId}
          onChange={(e) => {
            const v = e.target.value;
            setRouteId(v ? Number(v) : "");
          }}
          disabled={loading}
        >
          <option value="">Select Route</option>
          {routes.map((r) => (
            <option key={r.id} value={r.id}>
              {r.routeName}
            </option>
          ))}
        </Select>

        <Select
          value={vehicleId}
          onChange={(e) => {
            const v = e.target.value;
            setVehicleId(v ? Number(v) : "");
          }}
          disabled={loading}
        >
          <option value="">Select Vehicle</option>
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>
              {v.vehicleNumber} - {v.driverName}
            </option>
          ))}
        </Select>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleAssign} disabled={loading}>
            {loading ? "Assigning..." : "Assign"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
