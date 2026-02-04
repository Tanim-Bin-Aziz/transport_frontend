import type { ReactNode } from "react";

export interface Student {
  id: number;
  studentCode?: string;
  firstName: string;
  lastName?: string;
  className?: string;
  section?: string;
  phone?: string;
}

export interface Route {
  id: number;
  routeName: string;

  vehicle?: {
    vehicleNumber: string;
    driverName?: string;
  } | null;

  transportFee?: {
    amount: number;
    billingCycle: string;
  } | null;

  pickupPoints?: {
    name: string;
    id: number;
    pickupPoint: {
      id: number;
      name: string;
    };
  }[];
}
export type AssignmentStatus = "ACTIVE" | "INACTIVE";

export interface TransportAssignment {
  vehicleNumber: ReactNode;
  routeName: ReactNode;
  id: number;
  student: Student;
  route: {
    routeName: string;
    vehicle?: {
      vehicleNumber: string;
      driverName?: string;
    } | null;
    transportFee?: {
      amount: number;
      feeName?: string;
      billingCycle: string;
    } | null;
  };
  pickupPoint: string;
  fee: number;
  status?: AssignmentStatus;
}
export type PaymentStatus = "UNPAID" | "PAID" | "PARTIAL" | "OVERDUE";

export interface TransportFeeRecord {
  id: number;
  studentName: string;
  studentId: string;
  feeName: string;
  amount: number;
  month: string;
  year: number;
  remainDays: number;
  feeStatus: PaymentStatus;
}
