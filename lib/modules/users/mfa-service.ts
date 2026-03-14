import { ApiError } from "@/lib/core/api/errors";

type UserFactor = {
  userId: string;
  method: "totp";
  secret: string;
  label: string;
  enabledAt: string;
};

type EnrollmentChallenge = {
  token: string;
  userId: string;
  secret: string;
  expiresAt: number;
};

type LoginChallenge = {
  token: string;
  userId: string;
  expiresAt: number;
};

const TOTP_WINDOW_MS = 30_000;
const ENROLLMENT_TTL_MS = 10 * 60_000;
const LOGIN_CHALLENGE_TTL_MS = 5 * 60_000;

const factors = new Map<string, UserFactor>();
const enrollmentChallenges = new Map<string, EnrollmentChallenge>();
const loginChallenges = new Map<string, LoginChallenge>();

function fnvHash(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash +=
      (hash << 1) +
      (hash << 4) +
      (hash << 7) +
      (hash << 8) +
      (hash << 24);
  }

  return hash >>> 0;
}

function generateCode(secret: string, epochWindow: number): string {
  const hash = fnvHash(`${secret}:${epochWindow}`);
  return String(hash % 1_000_000).padStart(6, "0");
}

function validateCode(secret: string, code: string): boolean {
  if (!/^\d{6}$/.test(code)) {
    return false;
  }

  const currentWindow = Math.floor(Date.now() / TOTP_WINDOW_MS);
  for (let offset = -1; offset <= 1; offset += 1) {
    if (generateCode(secret, currentWindow + offset) === code) {
      return true;
    }
  }

  return false;
}

function createSecret(): string {
  return crypto.randomUUID().replaceAll("-", "").slice(0, 20).toUpperCase();
}

function assertNotExpired(expiresAt: number, label: string): void {
  if (expiresAt < Date.now()) {
    throw new ApiError(400, "VALIDATION_ERROR", `${label} has expired`);
  }
}

export function hasMfaFactor(userId: string): boolean {
  return factors.has(userId);
}

export function beginMfaEnrollment(userId: string, email: string): {
  enrollmentToken: string;
  secret: string;
  otpauthUri: string;
  bootstrapCode: string;
  expiresAt: string;
} {
  const existing = factors.get(userId);
  if (existing) {
    throw new ApiError(409, "CONFLICT", "MFA factor already enrolled");
  }

  const secret = createSecret();
  const token = crypto.randomUUID();
  const expiresAt = Date.now() + ENROLLMENT_TTL_MS;

  enrollmentChallenges.set(token, { token, userId, secret, expiresAt });

  return {
    enrollmentToken: token,
    secret,
    otpauthUri: `otpauth://totp/SmartLabPro:${encodeURIComponent(email)}?secret=${secret}&issuer=SmartLabPro`,
    bootstrapCode: generateCode(secret, Math.floor(Date.now() / TOTP_WINDOW_MS)),
    expiresAt: new Date(expiresAt).toISOString(),
  };
}

export function completeMfaEnrollment(userId: string, enrollmentToken: string, code: string): UserFactor {
  const pending = enrollmentChallenges.get(enrollmentToken);
  if (!pending || pending.userId !== userId) {
    throw new ApiError(400, "VALIDATION_ERROR", "Invalid enrollment token");
  }

  assertNotExpired(pending.expiresAt, "Enrollment token");

  if (!validateCode(pending.secret, code)) {
    throw new ApiError(400, "VALIDATION_ERROR", "Invalid MFA code");
  }

  const factor: UserFactor = {
    userId,
    method: "totp",
    secret: pending.secret,
    label: "TOTP",
    enabledAt: new Date().toISOString(),
  };

  factors.set(userId, factor);
  enrollmentChallenges.delete(enrollmentToken);
  return factor;
}

export function beginMfaChallenge(userId: string): { challengeToken: string; expiresAt: string } {
  if (!hasMfaFactor(userId)) {
    throw new ApiError(400, "VALIDATION_ERROR", "No MFA factor enrolled");
  }

  const token = crypto.randomUUID();
  const expiresAt = Date.now() + LOGIN_CHALLENGE_TTL_MS;
  loginChallenges.set(token, { token, userId, expiresAt });

  return {
    challengeToken: token,
    expiresAt: new Date(expiresAt).toISOString(),
  };
}

export function verifyMfaChallenge(userId: string, challengeToken: string, code: string): boolean {
  const challenge = loginChallenges.get(challengeToken);
  if (!challenge || challenge.userId !== userId) {
    throw new ApiError(400, "VALIDATION_ERROR", "Invalid MFA challenge token");
  }

  assertNotExpired(challenge.expiresAt, "MFA challenge token");

  const factor = factors.get(userId);
  if (!factor) {
    throw new ApiError(400, "VALIDATION_ERROR", "No MFA factor enrolled");
  }

  if (!validateCode(factor.secret, code)) {
    throw new ApiError(400, "VALIDATION_ERROR", "Invalid MFA code");
  }

  loginChallenges.delete(challengeToken);
  return true;
}

export function getMfaFactorStatus(userId: string): { enrolled: boolean; method?: "totp"; enabledAt?: string } {
  const factor = factors.get(userId);
  if (!factor) {
    return { enrolled: false };
  }

  return { enrolled: true, method: factor.method, enabledAt: factor.enabledAt };
}