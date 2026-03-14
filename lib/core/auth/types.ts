export type Role =
  | "lab_admin"
  | "pathologist"
  | "lab_technician"
  | "phlebotomist"
  | "compliance_officer"
  | "read_only";

export type Session = {
  userId: string;
  role: Role;
  email: string;
  fullName: string;
  mfaVerified: boolean;
  lastAuthenticatedAt: string;
};
