import { ApiError } from "@/lib/core/api/errors";

export type PatientRecord = {
  id: string;
  fullName: string;
  dateOfBirth: string;
  medicalRecordNumber: string;
  createdAt: string;
  updatedAt: string;
};

export type CreatePatientInput = {
  fullName: string;
  dateOfBirth: string;
  medicalRecordNumber: string;
};

export type UpdatePatientInput = Partial<CreatePatientInput>;

const seedNow = new Date().toISOString();
const patients: PatientRecord[] = [
  {
    id: "10000000-0000-0000-0000-000000000001",
    fullName: "Aarav Mehta",
    dateOfBirth: "1988-03-12",
    medicalRecordNumber: "MRN-1001",
    createdAt: seedNow,
    updatedAt: seedNow,
  },
  {
    id: "10000000-0000-0000-0000-000000000002",
    fullName: "Nisha Patel",
    dateOfBirth: "1993-11-04",
    medicalRecordNumber: "MRN-1002",
    createdAt: seedNow,
    updatedAt: seedNow,
  },
  {
    id: "10000000-0000-0000-0000-000000000003",
    fullName: "Priya Sharma",
    dateOfBirth: "1975-06-22",
    medicalRecordNumber: "MRN-1003",
    createdAt: seedNow,
    updatedAt: seedNow,
  },
  {
    id: "10000000-0000-0000-0000-000000000004",
    fullName: "Vikram Singh",
    dateOfBirth: "1965-01-15",
    medicalRecordNumber: "MRN-1004",
    createdAt: seedNow,
    updatedAt: seedNow,
  },
  {
    id: "10000000-0000-0000-0000-000000000005",
    fullName: "Ananya Gupta",
    dateOfBirth: "2001-09-30",
    medicalRecordNumber: "MRN-1005",
    createdAt: seedNow,
    updatedAt: seedNow,
  },
];

export function listPatients(): PatientRecord[] {
  return [...patients];
}

export function findPatientById(id: string): PatientRecord | null {
  return patients.find((patient) => patient.id === id) ?? null;
}

function ensureUnique(input: { fullName: string; dateOfBirth: string; medicalRecordNumber: string }, excludeId?: string) {
  const duplicateMrm = patients.find(
    (patient) =>
      patient.medicalRecordNumber.toLowerCase() === input.medicalRecordNumber.toLowerCase() && patient.id !== excludeId,
  );

  if (duplicateMrm) {
    throw new ApiError(409, "CONFLICT", "Patient with this medicalRecordNumber already exists");
  }

  const duplicateDemographics = patients.find(
    (patient) =>
      patient.fullName.toLowerCase() === input.fullName.toLowerCase() &&
      patient.dateOfBirth === input.dateOfBirth &&
      patient.id !== excludeId,
  );

  if (duplicateDemographics) {
    throw new ApiError(409, "CONFLICT", "Potential duplicate patient detected for same name and dateOfBirth");
  }
}

export function createPatient(input: CreatePatientInput): PatientRecord {
  ensureUnique(input);

  const now = new Date().toISOString();
  const patient: PatientRecord = {
    id: crypto.randomUUID(),
    fullName: input.fullName,
    dateOfBirth: input.dateOfBirth,
    medicalRecordNumber: input.medicalRecordNumber,
    createdAt: now,
    updatedAt: now,
  };

  patients.push(patient);
  return patient;
}

export function updatePatient(id: string, input: UpdatePatientInput): PatientRecord {
  const patient = findPatientById(id);
  if (!patient) {
    throw new ApiError(404, "NOT_FOUND", "Patient not found");
  }

  const next = {
    fullName: input.fullName ?? patient.fullName,
    dateOfBirth: input.dateOfBirth ?? patient.dateOfBirth,
    medicalRecordNumber: input.medicalRecordNumber ?? patient.medicalRecordNumber,
  };

  ensureUnique(next, id);

  patient.fullName = next.fullName;
  patient.dateOfBirth = next.dateOfBirth;
  patient.medicalRecordNumber = next.medicalRecordNumber;
  patient.updatedAt = new Date().toISOString();
  return patient;
}

export function deletePatient(id: string): { deleted: true; id: string } {
  const index = patients.findIndex((patient) => patient.id === id);
  if (index < 0) {
    throw new ApiError(404, "NOT_FOUND", "Patient not found");
  }

  patients.splice(index, 1);
  return { deleted: true, id };
}
