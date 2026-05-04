/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { Button } from "../../components/ui/button";
import { Dialog } from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { Switch } from "../../components/ui/switch";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  pickupPoint?: any;
}

export default function AddPickupPointModal({
  open,
  onClose,
  onSuccess,
  pickupPoint,
}: Props) {
  const isEdit = Boolean(pickupPoint?.id);

  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [active, setActive] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (pickupPoint) {
      setName(pickupPoint.name || "");
      setLocation(pickupPoint.location || "");
      setActive(pickupPoint.status ? pickupPoint.status === "ACTIVE" : true);
    } else {
      setName("");
      setLocation("");
      setActive(true);
    }
  }, [pickupPoint, open]);

  const handleSubmit = async () => {
    if (!name || !location) {
      alert("Please fill all required fields!");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("token");

      const url = isEdit
        ? `https://transport-backend-murex.vercel.app/pickup-points/${pickupPoint.id}`
        : `https://transport-backend-murex.vercel.app/pickup-points`;

      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, location, active }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Request failed");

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
      title={isEdit ? "Edit Pickup Point" : "Add New Pickup Point"}
      description={
        isEdit
          ? "Update pickup point information."
          : "Add a new pickup point location."
      }
    >
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium">Pickup Point Name *</label>
          <Input
            placeholder="e.g. Mirpur 1"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div>
          <label className="text-sm font-medium">Location *</label>
          <Textarea
            placeholder="e.g. Sony Square, Mirpur"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>

        <div className="flex items-center justify-between bg-gray-50 p-3 rounded-md">
          <div>
            <p className="font-medium text-sm">Status</p>
            <p className="text-xs text-gray-500">
              Set pickup point as active or inactive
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
              ? isEdit
                ? "Saving..."
                : "Creating..."
              : isEdit
                ? "Save"
                : "Create"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
