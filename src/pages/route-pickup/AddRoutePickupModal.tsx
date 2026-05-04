/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { Dialog } from "../../components/ui/dialog";
import { Button } from "../../components/ui/button";

export default function AddRoutePickupModal({
  open,
  onClose,
  editData,
  onSuccess,
}: any) {
  const token = localStorage.getItem("token");

  const [routeId, setRouteId] = useState<number | "">(
    editData ? editData.route.id : "",
  );
  const [pickupPointId, setPickupPointId] = useState<number | "">(
    editData ? editData.pickupPoint.id : "",
  );
  const [stopOrder, setStopOrder] = useState(
    editData ? String(editData.stopOrder) : "",
  );

  const [routes, setRoutes] = useState<any[]>([]);
  const [pickupPoints, setPickupPoints] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;

    Promise.all([
      fetch("https://transport-backend-murex.vercel.app/routes", {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => r.json()),
      fetch("https://transport-backend-murex.vercel.app/pickup-points", {
        headers: { Authorization: `Bearer ${token}` },
      }).then((r) => r.json()),
    ]).then(([r, p]) => {
      setRoutes(r || []);
      setPickupPoints(p || []);
    });
  }, [open, token]);

  const handleSubmit = async () => {
    if (!routeId || !pickupPointId || !stopOrder) {
      alert("All fields required");
      return;
    }

    setLoading(true);

    await fetch(
      editData
        ? `https://transport-backend-murex.vercel.app/routes-pickup/${editData.id}`
        : "https://transport-backend-murex.vercel.app/routes-pickup",
      {
        method: editData ? "PUT" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          routeId,
          pickupPointId,
          stopOrder: Number(stopOrder),
        }),
      },
    );

    onSuccess();
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} title="Route Pickup">
      <div className="space-y-4">
        <select
          className="w-full border rounded p-2"
          value={routeId}
          onChange={(e) => setRouteId(Number(e.target.value))}
        >
          <option value="">Select Route</option>
          {routes.map((r) => (
            <option key={r.id} value={r.id}>
              {r.routeName}
            </option>
          ))}
        </select>

        <select
          className="w-full border rounded p-2"
          value={pickupPointId}
          onChange={(e) => setPickupPointId(Number(e.target.value))}
        >
          <option value="">Select Pickup Point</option>
          {pickupPoints.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Stop Order"
          className="w-full border rounded p-2"
          value={stopOrder}
          onChange={(e) => setStopOrder(e.target.value)}
        />

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {editData ? "Update" : "Add"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
