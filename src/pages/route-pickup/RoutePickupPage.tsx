import { useState, useEffect, useCallback } from "react";
import { Pencil, Trash2 } from "lucide-react";
import PageHeader from "../../components/ui/PageHeader";
import { Badge } from "../../components/ui/badge";
import AddRoutePickupModal from "./AddRoutePickupModal";

interface RoutePickup {
  id: number;
  stopOrder: number;
  route: {
    id: number;
    routeName: string;
  };
  pickupPoint: {
    id: number;
    name: string;
  };
}

export default function RoutePickupPage() {
  const [open, setOpen] = useState(false);
  const [editData, setEditData] = useState<RoutePickup | null>(null);
  const [pickups, setPickups] = useState<RoutePickup[]>([]);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");

  const fetchPickups = useCallback(async () => {
    if (!token) {
      console.warn("No auth token found");
      setPickups([]);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        "https://transport-backend-murex.vercel.app/routes-pickup",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) {
        throw new Error(`Request failed: ${res.status}`);
      }

      const data = await res.json();
      setPickups(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch pickups:", err);
      setPickups([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchPickups();
  }, [fetchPickups]);

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this pickup point?")) return;
    if (!token) return;

    try {
      const res = await fetch(
        `https://transport-backend-murex.vercel.app/routes-pickup/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.ok) {
        throw new Error("Failed to delete pickup");
      }

      fetchPickups();
    } catch (err) {
      console.error(err);
      alert("Failed to delete pickup point");
    }
  };

  return (
    <>
      <PageHeader
        title="Route Pickup Points"
        subtitle="Assign pickup points with stop order"
        actionText="+ Add Pickup"
        onAction={() => {
          setEditData(null);
          setOpen(true);
        }}
      />

      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <h2 className="font-semibold mb-4">All Route PickUp Points</h2>

        {loading ? (
          <p className="text-center text-gray-500 py-6">Loading...</p>
        ) : pickups.length === 0 ? (
          <p className="text-center text-gray-500 py-6">
            No pickup points found
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 text-gray-500">
              <tr>
                <th className="text-left">Route</th>
                <th className="text-left">Pickup Point</th>
                <th className="text-left">Stop Order</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pickups.map((p) => (
                <tr key={p.id} className="border-b border-gray-200">
                  <td className="py-3">{p.route.routeName}</td>
                  <td>{p.pickupPoint.name}</td>
                  <td>
                    <Badge variant="secondary">{p.stopOrder}</Badge>
                  </td>
                  <td className="flex justify-end gap-2 py-3">
                    <Pencil
                      size={16}
                      className="cursor-pointer"
                      onClick={() => {
                        setEditData(p);
                        setOpen(true);
                      }}
                    />
                    <Trash2
                      size={16}
                      className="text-red-500 cursor-pointer"
                      onClick={() => handleDelete(p.id)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <AddRoutePickupModal
        key={editData?.id ?? "new"}
        open={open}
        onClose={() => setOpen(false)}
        editData={editData}
        onSuccess={fetchPickups}
      />
    </>
  );
}
