/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { Button } from "../../components/ui/button";
import { Dialog } from "../../components/ui/dialog";
import { Input } from "../../components/ui/input";

export default function AddVehicleModal({
  open,
  onClose,
  onSuccess,
  vehicle,
}: any) {
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [driverName, setDriverName] = useState("");
  const [helperName, setHelperName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (vehicle) {
      setVehicleNumber(vehicle.vehicleNumber || "");
      setDriverName(vehicle.driverName || "");
      setHelperName(vehicle.helperName || "");
      setContactNumber(vehicle.contactNumber || "");
    } else {
      setVehicleNumber("");
      setDriverName("");
      setHelperName("");
      setContactNumber("");
    }
  }, [vehicle, open]);

  const handleSubmit = async () => {
    if (!vehicleNumber || !driverName || !contactNumber) {
      alert("Please fill all required fields!");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const url = vehicle
        ? `https://transport-backend-murex.vercel.app/vehicles/${vehicle.id}`
        : "https://transport-backend-murex.vercel.app/vehicles";
      const method = vehicle ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          vehicleNumber,
          driverName,
          helperName,
          contactNumber,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save vehicle");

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
      title={vehicle ? "Edit Vehicle" : "Add Vehicle"}
    >
      <div className="space-y-4">
        <Input
          placeholder="Vehicle Number"
          value={vehicleNumber}
          onChange={(e) => setVehicleNumber(e.target.value)}
        />
        <Input
          placeholder="Driver Name"
          value={driverName}
          onChange={(e) => setDriverName(e.target.value)}
        />
        <Input
          placeholder="Helper Name (Optional)"
          value={helperName}
          onChange={(e) => setHelperName(e.target.value)}
        />
        <Input
          placeholder="Contact Number"
          value={contactNumber}
          onChange={(e) => setContactNumber(e.target.value)}
        />

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading
              ? vehicle
                ? "Updating..."
                : "Creating..."
              : vehicle
                ? "Update"
                : "Create"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
