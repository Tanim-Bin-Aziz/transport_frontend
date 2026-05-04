import { useEffect, useState } from "react";
import { UserPlus, Plus } from "lucide-react";
import axios from "axios";
import type { Student, TransportAssignment, TransportFeeRecord } from "./types";
import AddStudentModal from "./AddStudentModal";
import AssignTransportModal from "./AssignTransportModal";
import { Badge } from "../../components/ui/badge";

export default function StudentTransportPage() {
  const [tab, setTab] = useState<"transport" | "students" | "fees">(
    "transport",
  );
  const [students, setStudents] = useState<Student[]>([]);
  const [assignments, setAssignments] = useState<TransportAssignment[]>([]);
  const [feeRecords, setFeeRecords] = useState<TransportFeeRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [openStudent, setOpenStudent] = useState(false);
  const [openAssign, setOpenAssign] = useState(false);

  const token = localStorage.getItem("token");

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await axios.get<Student[]>(
        "https://transport-backend-murex.vercel.app/students",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      setStudents(
        (res.data || []).map((s) => ({
          ...s,
          phone: s.phone?.toString() || "",
          studentCode: s.studentCode?.toString() || "",
        })),
      );
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAssignments = async () => {
    try {
      const res = await axios.get<TransportAssignment[]>(
        "https://transport-backend-murex.vercel.app/transport-assignments",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setAssignments(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchFeeRecords = async () => {
    try {
      const res = await axios.get<TransportFeeRecord[]>(
        "https://transport-backend-murex.vercel.app/transport-assignments/student-transport-fees",
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setFeeRecords(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchAssignments();
    fetchFeeRecords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-2xl font-bold">Student Transport Management</h1>
        <div className="flex gap-3">
          <button
            onClick={() => setOpenStudent(true)}
            className="flex items-center gap-2 px-4 py-2 border rounded-lg"
          >
            <UserPlus size={16} /> Add Student
          </button>
          <button
            onClick={() => setOpenAssign(true)}
            className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg"
          >
            <Plus size={16} /> Assign Transport
          </button>
        </div>
      </div>

      <div className="flex gap-2 bg-gray-100 p-1 rounded-xl w-fit mb-6">
        <button
          onClick={() => setTab("transport")}
          className={`px-4 py-2 rounded-lg ${
            tab === "transport" ? "bg-white shadow" : ""
          }`}
        >
          Transport Assignments
        </button>
        <button
          onClick={() => setTab("students")}
          className={`px-4 py-2 rounded-lg ${
            tab === "students" ? "bg-white shadow" : ""
          }`}
        >
          All Students
        </button>
        <button
          onClick={() => setTab("fees")}
          className={`px-4 py-2 rounded-lg ${
            tab === "fees" ? "bg-white shadow" : ""
          }`}
        >
          Fees Record
        </button>
      </div>

      {tab === "students" && (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="font-semibold mb-4">All Students</h2>
          {loading ? (
            <p>Loading students...</p>
          ) : (
            <table className="w-full text-sm table-auto">
              <thead className="border-b border-gray-200 text-gray-500">
                <tr className="text-left">
                  <th className="py-2">Code</th>
                  <th className="py-2">Name</th>
                  <th className="py-2">Class</th>
                  <th className="py-2">Section</th>
                  <th className="py-2">Phone</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id} className="border-b border-gray-200">
                    <td className="py-2">{s.studentCode || "-"}</td>
                    <td className="py-2">
                      {s.firstName} {s.lastName || ""}
                    </td>
                    <td className="py-2">{s.className || "-"}</td>
                    <td className="py-2">{s.section || "-"}</td>
                    <td className="py-2">{s.phone || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "transport" && (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="font-semibold mb-4">Transport Assignments</h2>

          <table className="w-full text-sm table-auto">
            <thead className="border-b border-gray-200 text-gray-500">
              <tr className="text-left">
                <th className="py-2">Student ID</th>
                <th className="py-2">Student Name</th>
                <th className="py-2">Route</th>
                <th className="py-2">Pickup Point</th>
                <th className="py-2">Vehicle</th>
                <th className="py-2">Monthly Fee</th>
                <th className="py-2">Assignment Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>

            <tbody>
              {assignments.map((a) => {
                const studentName =
                  `${a.student.firstName} ${a.student.lastName || ""}`.trim();
                const studentId =
                  a.student.studentCode || a.student.id?.toString() || "-";
                const status = a.status || "ACTIVE";

                return (
                  <tr key={a.id} className="border-b border-gray-200">
                    <td className="py-2">{studentId}</td>
                    <td className="py-2">{studentName}</td>
                    <td className="py-2">{a.routeName || "-"}</td>
                    <td className="py-2">{a.pickupPoint || "-"}</td>
                    <td className="py-2">{a.vehicleNumber || "-"}</td>
                    <td className="py-2">{a.fee ?? "-"}</td>

                    <td className="py-2">
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          status === "ACTIVE"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {status}
                      </span>
                    </td>

                    <td className="py-2">
                      <div className="flex gap-2">
                        <button
                          className="px-3 py-1 rounded-md border hover:bg-gray-50"
                          onClick={() => console.log("Edit", a.id)}
                        >
                          Edit
                        </button>

                        <button
                          className="px-3 py-1 rounded-md border border-red-300 text-red-600 hover:bg-red-50"
                          onClick={() => console.log("Delete", a.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === "fees" && (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="font-semibold mb-4">Fee Records</h2>

          <table className="w-full text-sm table-auto">
            <thead className="border-b border-gray-200 text-gray-500">
              <tr className="text-left">
                <th className="py-2">Student</th>
                <th className="py-2">Student ID</th>
                <th className="py-2">Fee Name</th>
                <th className="py-2">Amount</th>
                <th className="py-2">Month</th>
                <th className="py-2">Year</th>
                <th className="py-2">Remain days</th>
                <th className="py-2">Fee Status</th>
              </tr>
            </thead>

            <tbody>
              {feeRecords.map((f) => (
                <tr key={f.id} className="border-b border-gray-200 ">
                  <td className="py-2">{f.studentName}</td>
                  <td className="py-2">{f.studentId}</td>
                  <td className="py-2">{f.feeName}</td>
                  <td className="py-2">{f.amount}</td>
                  <td className="py-2">{f.month}</td>
                  <td className="py-2">{f.year}</td>
                  <td className="py-2">{f.remainDays}</td>
                  <td className="py-2">
                    <Badge variant={"destructive"}>{f.feeStatus}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {openStudent && (
        <AddStudentModal
          onClose={() => setOpenStudent(false)}
          onSuccess={fetchStudents}
        />
      )}

      {openAssign && (
        <AssignTransportModal
          onClose={() => setOpenAssign(false)}
          onSuccess={async () => {
            await fetchAssignments();
            await fetchFeeRecords();
          }}
          students={students || []}
        />
      )}
    </div>
  );
}
