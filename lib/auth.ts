import crypto from "crypto";
import { cookies } from "next/headers";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const JWT_SECRET = process.env.NEXTAUTH_SECRET || "a_premium_secure_antigravity_nextauth_secret_with_32_characters";

// --- PASSWORD HASHING (scrypt) ---
export function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(16).toString("hex");
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) reject(err);
      resolve(`${salt}:${derivedKey.toString("hex")}`);
    });
  });
}

export function comparePassword(password: string, hash: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const [salt, key] = hash.split(":");
    if (!salt || !key) return resolve(false);
    crypto.scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) reject(err);
      resolve(crypto.timingSafeEqual(Buffer.from(key, "hex"), derivedKey));
    });
  });
}

// --- NATIVE JWT IMPLEMENTATION ---
function base64urlEncode(str: string): string {
  return Buffer.from(str)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64urlDecode(str: string): string {
  let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  while (base64.length % 4) {
    base64 += "=";
  }
  return Buffer.from(base64, "base64").toString("utf8");
}

export function signToken(payload: any, expiresInSeconds: number = 86400): string {
  const header = { alg: "HS256", typ: "JWT" };
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const fullPayload = { ...payload, exp };

  const encodedHeader = base64urlEncode(JSON.stringify(header));
  const encodedPayload = base64urlEncode(JSON.stringify(fullPayload));

  const signature = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest();
  const encodedSignature = base64urlEncode(signature.toString("binary"));

  return `${encodedHeader}.${encodedPayload}.${encodedSignature}`;
}

export function verifyToken(token: string): any | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [encodedHeader, encodedPayload, encodedSignature] = parts;
    if (!encodedHeader || !encodedPayload || !encodedSignature) return null;

    const expectedSignature = crypto
      .createHmac("sha256", JWT_SECRET)
      .update(`${encodedHeader}.${encodedPayload}`)
      .digest();
    const encodedExpectedSignature = base64urlEncode(expectedSignature.toString("binary"));

    if (encodedSignature !== encodedExpectedSignature) {
      return null;
    }

    const payload = JSON.parse(base64urlDecode(encodedPayload));
    if (payload.exp && Date.now() / 1000 > payload.exp) {
      return null; // Expired
    }

    return payload;
  } catch (e) {
    return null;
  }
}

// --- SESSION MANAGEMENT ---
export async function getSessionUser() {
  try {
    // Next.js 16 Async Request API requirement: cookies() must be awaited
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;
    if (!token) return null;

    const payload = verifyToken(token);
    if (!payload || !payload.id) return null;

    // Fetch user from DB to verify active status and load fields/roles
    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      include: {
        subscription: true,
      },
    });

    if (!user) return null;
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      mfaEnabled: user.mfaEnabled,
      subscription: user.subscription ? {
        tier: user.subscription.tier,
        status: user.subscription.status,
      } : { tier: "FREE", status: "inactive" },
    };
  } catch (error) {
    return null;
  }
}

// --- OTP / 2FA HELPERS ---
export function generateOTP(): string {
  // Generate a random 6-digit numeric OTP
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function generateTOTPSecret(): string {
  return crypto.randomBytes(20).toString("hex");
}

export function verifyTOTP(secret: string, token: string): boolean {
  // Simplistic validation of custom TOTP for SaaS demonstration.
  // In production, you would map standard TOTP counter.
  // We'll generate a hash based on the current 30s window and the secret.
  const timeStep = Math.floor(Date.now() / 30000);
  const hash = crypto
    .createHmac("sha1", secret)
    .update(timeStep.toString())
    .digest("hex");
  const code = (parseInt(hash.slice(-8), 16) % 1000000).toString().padStart(6, "0");
  
  // Also check previous window to be lenient with latency
  const hashPrev = crypto
    .createHmac("sha1", secret)
    .update((timeStep - 1).toString())
    .digest("hex");
  const codePrev = (parseInt(hashPrev.slice(-8), 16) % 1000000).toString().padStart(6, "0");

  return token === code || token === codePrev;
}
