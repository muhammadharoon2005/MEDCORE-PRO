export enum UserRole {
  ADMIN = "ADMIN",
  DOCTOR = "DOCTOR",
  NURSE = "NURSE",
  CLINICAL = "CLINICAL",
  PATIENT = "PATIENT",
  ACCOUNTANT = "ACCOUNTANT",
}

export enum UserStatus {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "MESSAGE" | "SYSTEM" | "EMERGENCY" | "MEDICATION" | "INVENTORY";
  isRead: boolean;
  timestamp: string;
  data?: any;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: "MEDICINE" | "SUPPLY" | "EQUIPMENT";
  stock: number;
  unit: string;
  minLevel: number;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  message: string;
  timestamp: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  status: UserStatus;
  specialization?: string;
  phoneNumber?: string;
  medicalHistory?: MedicalRecord[];
  billingRecords?: BillingRecord[];
  chatSettings?: {
    retentionPolicy: "NEVER" | "24_HOURS" | "AFTER_SEEN";
  };
}

export interface MedicalRecord {
  id: string;
  date: string;
  diagnosis: string;
  doctorName: string;
  doctorId: string;
  treatment: string;
  prescription: string;
  prescriptionStatus?: "PENDING" | "DISPATCHED" | "RECEIVED";
}

export interface BillingRecord {
  id: string;
  date: string;
  amount: number;
  status: "PAID" | "UNPAID" | "PENDING";
  description: string;
  patientId: string;
  patientName: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  reason: string;
  status: "SCHEDULED" | "COMPLETED" | "CANCELLED";
  createdBy: "DOCTOR" | "PATIENT";
  lastModifiedBy?: "DOCTOR" | "PATIENT";
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: UserRole;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  isEmergency: boolean;
  patientName?: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: string;
  createdAt: string;
  isSeen: boolean;
  retentionPolicy: "NEVER" | "24_HOURS" | "AFTER_SEEN";
}

// Added VitalsRecord interface to fix missing member errors in store.ts and NurseDashboard.tsx
export interface VitalsRecord {
  id: string;
  patientId: string;
  timestamp: string;
  bp: string;
  hr: string;
  temp: string;
}
