/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { Button } from "../../components/ui/button";
import { Dialog } from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Switch } from "../../components/ui/switch";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  route?: any;
}

export default function AddRouteModal({
  open,
  onClose,
  onSuccess,
  route,
}: Props) {
  const [routeName, setRouteName] = useState("");
  const [startPoint, setStartPoint] = useState("");
  const [endPoint, setEndPoint] = useState("");
  const [active, setActive] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (route) {
      setRouteName(route.routeName || "");
      setStartPoint(route.startPoint || "");
      setEndPoint(route.endPoint || "");
      setActive(route.status === "ACTIVE");
    } else {
      setRouteName("");
      setStartPoint("");
      setEndPoint("");
      setActive(true);
    }
  }, [route, open]);

  const handleSubmit = async () => {
    if (!routeName || !startPoint || !endPoint) {
      alert("Please fill all required fields!");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const url = route
        ? `https://transport-backend-murex.vercel.app/routes/${route.id}`
        : "https://transport-backend-murex.vercel.app/routes";
      const method = route ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          routeName,
          startPoint,
          endPoint,
          status: active ? "ACTIVE" : "INACTIVE",
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save route");

      onSuccess();
      onClose();
    } catch (err: any) {
      alert(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={route ? "Edit Route" : "Add New Route"}
      description={
        route ? "Update route details" : "Create a new transport route."
      }
    >
      <div className="space-y-4">
        <Input
          placeholder="Route Name (e.g., Route A - North Zone)"
          value={routeName}
          onChange={(e) => setRouteName(e.target.value)}
        />
        <Input
          placeholder="Start Point (e.g., School Main Gate)"
          value={startPoint}
          onChange={(e) => setStartPoint(e.target.value)}
        />
        <Input
          placeholder="End Point (e.g., North District Terminal)"
          value={endPoint}
          onChange={(e) => setEndPoint(e.target.value)}
        />

        <div className="flex items-center justify-between bg-gray-50 p-3 rounded-md">
          <div>
            <p className="font-medium text-sm">Status</p>
            <p className="text-xs text-gray-500">
              Set route as active or inactive
            </p>
          </div>
          <Switch checked={active} onChange={setActive} />
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading
              ? route
                ? "Updating..."
                : "Creating..."
              : route
                ? "Update"
                : "Create"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
