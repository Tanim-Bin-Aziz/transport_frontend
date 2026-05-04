import { type ChangeEvent, useState } from "react";
import axios from "axios";

interface AddStudentModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddStudentModal({
  onClose,
  onSuccess,
}: AddStudentModalProps) {
  const [form, setForm] = useState({
    studentCode: "",
    firstName: "",
    lastName: "",
    className: "",
    section: "",
    phone: "",
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No token found");

      const payload = { ...form, phone: form.phone.toString() };

      await axios.post(
        "https://transport-backend-murex.vercel.app/students",
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      onSuccess();
      onClose();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        console.error(err);
        alert("Failed to create student");
      } else {
        console.error(err);
        alert("An unknown error occurred");
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl w-125 p-6">
        <h3 className="font-semibold text-lg mb-4">Add New Student</h3>

        <div className="space-y-3">
          <input
            name="studentCode"
            placeholder="Student Code"
            value={form.studentCode}
            onChange={handleChange}
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />

          <input
            name="firstName"
            placeholder="First Name"
            value={form.firstName}
            onChange={handleChange}
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />

          <input
            name="lastName"
            placeholder="Last Name"
            value={form.lastName}
            onChange={handleChange}
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />

          <input
            name="className"
            placeholder="Class"
            value={form.className}
            onChange={handleChange}
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />

          <input
            name="section"
            placeholder="Section"
            value={form.section}
            onChange={handleChange}
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />

          <input
            name="phone"
            placeholder="Contact Number"
            value={form.phone}
            onChange={handleChange}
            className="w-full border rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 border rounded-lg">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-black text-white rounded-lg"
          >
            Add Student
          </button>
        </div>
      </div>
    </div>
  );
}
