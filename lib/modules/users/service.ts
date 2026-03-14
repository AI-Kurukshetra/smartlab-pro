import { ApiError } from "@/lib/core/api/errors";
import { Role } from "@/lib/core/auth/types";
import { hashPassword, verifyPassword } from "@/lib/core/auth/password";

export type ManagedUserStatus = "active" | "disabled";

export type ManagedUser = {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  status: ManagedUserStatus;
  passwordHash: string;
  createdAt: string;
  updatedAt: string;
};

const SEED_PASSWORD = "admin123";

const users: ManagedUser[] = [
  {
    id: "11111111-1111-1111-1111-111111111111",
    email: "admin@smartlab.local",
    fullName: "Lab Administrator",
    role: "lab_admin",
    status: "active",
    passwordHash: hashPassword(SEED_PASSWORD),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "11111111-1111-1111-1111-111111111112",
    email: "pathologist@smartlab.local",
    fullName: "Dr. Sarah Patel",
    role: "pathologist",
    status: "active",
    passwordHash: hashPassword(SEED_PASSWORD),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "11111111-1111-1111-1111-111111111113",
    email: "tech@smartlab.local",
    fullName: "Rahul Mehta",
    role: "lab_technician",
    status: "active",
    passwordHash: hashPassword(SEED_PASSWORD),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export type PublicUser = Omit<ManagedUser, "passwordHash">;

function toPublic(user: ManagedUser): PublicUser {
  const { passwordHash: _, ...rest } = user;
  return rest;
}

export function listUsers(): PublicUser[] {
  return users.map(toPublic);
}

export function findUserById(userId: string): PublicUser | null {
  const user = users.find((u) => u.id === userId);
  return user ? toPublic(user) : null;
}

export function findUserByEmail(email: string): ManagedUser | null {
  return users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase()) ?? null;
}

export function authenticateUser(email: string, password: string): PublicUser {
  const user = findUserByEmail(email);
  if (!user || user.status !== "active") {
    throw new ApiError(401, "UNAUTHORIZED", "Invalid email or password");
  }

  if (!verifyPassword(password, user.passwordHash)) {
    throw new ApiError(401, "UNAUTHORIZED", "Invalid email or password");
  }

  return toPublic(user);
}

export function registerUser(input: {
  email: string;
  password: string;
  fullName: string;
  role?: Role;
}): PublicUser {
  if (!input.email?.trim()) {
    throw new ApiError(400, "VALIDATION_ERROR", "Email is required");
  }
  if (!input.password || input.password.length < 6) {
    throw new ApiError(400, "VALIDATION_ERROR", "Password must be at least 6 characters");
  }
  if (!input.fullName?.trim()) {
    throw new ApiError(400, "VALIDATION_ERROR", "Full name is required");
  }

  const duplicate = users.find((u) => u.email.toLowerCase() === input.email.toLowerCase());
  if (duplicate) {
    throw new ApiError(409, "CONFLICT", "An account with this email already exists");
  }

  const now = new Date().toISOString();
  const user: ManagedUser = {
    id: crypto.randomUUID(),
    email: input.email.trim().toLowerCase(),
    fullName: input.fullName.trim(),
    role: input.role ?? "lab_technician",
    status: "active",
    passwordHash: hashPassword(input.password),
    createdAt: now,
    updatedAt: now,
  };

  users.push(user);
  return toPublic(user);
}

export function createUser(input: { email: string; role: Role; fullName?: string; password?: string }): PublicUser {
  const duplicate = users.find((u) => u.email.toLowerCase() === input.email.toLowerCase());
  if (duplicate) {
    throw new ApiError(409, "CONFLICT", "User with this email already exists");
  }

  const now = new Date().toISOString();
  const user: ManagedUser = {
    id: crypto.randomUUID(),
    email: input.email,
    fullName: input.fullName ?? input.email.split("@")[0],
    role: input.role,
    status: "active",
    passwordHash: hashPassword(input.password ?? "changeme123"),
    createdAt: now,
    updatedAt: now,
  };

  users.push(user);
  return toPublic(user);
}

export function updateUser(
  userId: string,
  input: Partial<{ email: string; role: Role; status: ManagedUserStatus; fullName: string; password: string }>,
): PublicUser {
  const user = users.find((u) => u.id === userId);
  if (!user) {
    throw new ApiError(404, "NOT_FOUND", "User not found");
  }

  if (input.email && input.email.toLowerCase() !== user.email.toLowerCase()) {
    const duplicate = users.find((item) => item.email.toLowerCase() === input.email?.toLowerCase() && item.id !== userId);
    if (duplicate) {
      throw new ApiError(409, "CONFLICT", "User with this email already exists");
    }
  }

  user.email = input.email ?? user.email;
  user.role = input.role ?? user.role;
  user.status = input.status ?? user.status;
  user.fullName = input.fullName ?? user.fullName;
  if (input.password) {
    user.passwordHash = hashPassword(input.password);
  }
  user.updatedAt = new Date().toISOString();
  return toPublic(user);
}

export function deleteUser(userId: string): { deleted: true; id: string } {
  const index = users.findIndex((item) => item.id === userId);
  if (index < 0) {
    throw new ApiError(404, "NOT_FOUND", "User not found");
  }

  users.splice(index, 1);
  return { deleted: true, id: userId };
}

export function updateUserStatus(userId: string, status: ManagedUserStatus): PublicUser {
  return updateUser(userId, { status });
}
