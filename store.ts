import {
  User,
  UserRole,
  UserStatus,
  Appointment,
  Task,
  Message,
  AppNotification,
  VitalsRecord,
  BillingRecord,
  InventoryItem,
  ContactInquiry,
} from "./types";

const STORAGE_KEY = "medcore_pro_db_v5";

const INITIAL_DATA = {
  users: [
    {
      id: "admin-1",
      name: "System Administrator",
      email: "administrator@hospital.com",
      password: "administrator123",
      role: UserRole.ADMIN,
      status: UserStatus.APPROVED,
    },
    {
      id: "doc-haroon",
      name: "MUHAMMAD HAROON",
      email: "doctor@hospital.com",
      password: "doctor1234",
      role: UserRole.DOCTOR,
      status: UserStatus.APPROVED,
      specialization: "Internal Medicine",
    },
    {
      id: "doc-maryam",
      name: "MARYAM ALLAHDITTA",
      email: "doctor@hospital.com",
      password: "doctor12345",
      role: UserRole.DOCTOR,
      status: UserStatus.APPROVED,
      specialization: "Surgery",
    },
    {
      id: "nurse-samina",
      name: "SAMINA SALEEM",
      email: "nurse@hospital.com",
      password: "nurse1234",
      role: UserRole.NURSE,
      status: UserStatus.APPROVED,
    },
    {
      id: "nurse-humna",
      name: "HUMNA ZAINAB",
      email: "nurse@hospital.com",
      password: "nurse12345",
      role: UserRole.NURSE,
      status: UserStatus.APPROVED,
    },
    {
      id: "acc-1",
      name: "Head Accountant",
      email: "accountant@hospital.com",
      password: "accountant123",
      role: UserRole.ACCOUNTANT,
      status: UserStatus.APPROVED,
    },
    {
      id: "clin-1",
      name: "Clinical Specialist",
      email: "clinist@hospital.com",
      password: "clinist123",
      role: UserRole.CLINICAL,
      status: UserStatus.APPROVED,
    },
    {
      id: "pat-ammar",
      name: "AMMAR YAQUB",
      email: "patient@hospital.com",
      password: "patient1234",
      role: UserRole.PATIENT,
      status: UserStatus.APPROVED,
      medicalHistory: [],
      billingRecords: [],
    },
  ] as User[],
  appointments: [] as Appointment[],
  tasks: [] as Task[],
  messages: [] as Message[],
  notifications: [] as AppNotification[],
  vitals: [] as VitalsRecord[],
  inquiries: [] as ContactInquiry[],
  inventory: [
    {
      id: "inv-1",
      name: "Paracetamol 500mg",
      category: "MEDICINE",
      stock: 1200,
      unit: "Tablets",
      minLevel: 200,
    },
    {
      id: "inv-2",
      name: "Insulin Glargine",
      category: "MEDICINE",
      stock: 15,
      unit: "Vials",
      minLevel: 20,
    },
    {
      id: "inv-3",
      name: "Surgical Masks",
      category: "SUPPLY",
      stock: 450,
      unit: "Pieces",
      minLevel: 100,
    },
    {
      id: "inv-4",
      name: "Latex Gloves (M)",
      category: "SUPPLY",
      stock: 8,
      unit: "Boxes",
      minLevel: 10,
    },
    {
      id: "inv-5",
      name: "Amoxicillin 250mg",
      category: "MEDICINE",
      stock: 50,
      unit: "Capsules",
      minLevel: 100,
    },
  ] as InventoryItem[],
  bills: [
    {
      id: "bill-1",
      patientId: "pat-ammar",
      patientName: "AMMAR YAQUB",
      date: "2024-05-15",
      amount: 250.0,
      status: "PAID",
      description: "Initial Consultation",
    },
  ] as BillingRecord[],
};

export const getDB = () => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
    return INITIAL_DATA;
  }
  return JSON.parse(data);
};

export const saveDB = (db: any) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
};

export const resetDB = () => {
  localStorage.removeItem(STORAGE_KEY);
  window.location.reload();
};
