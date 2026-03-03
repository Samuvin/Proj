const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LEN = 100;
const MIN_PASSWORD_LEN = 8;
const ALLOWED_ROLES = ["farmer", "retailer"] as const;

export function validateEmail(email: unknown): string {
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    throw new Error("Invalid email");
  }
  return email.trim().toLowerCase();
}

export function validateName(name: unknown): string {
  if (typeof name !== "string") {
    throw new Error("Name must be a string");
  }
  const trimmed = name.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_NAME_LEN) {
    throw new Error("Name must be 1–100 characters");
  }
  return trimmed;
}

export function validatePassword(password: unknown): string {
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LEN) {
    throw new Error("Password must be at least 8 characters");
  }
  return password;
}

export function validateRole(role: unknown): "farmer" | "retailer" {
  if (typeof role !== "string" || !ALLOWED_ROLES.includes(role as "farmer" | "retailer")) {
    throw new Error("Role must be farmer or retailer");
  }
  return role as "farmer" | "retailer";
}

const SAFE_FILENAME_REGEX = /^[a-zA-Z0-9._-]+$/;

/** Sanitize filename for display/diagnosis only; do not use for file paths. */
export function sanitizeFilename(filename: unknown): string {
  if (typeof filename !== "string") {
    throw new Error("Filename must be a string");
  }
  const base = filename.replace(/^.*[\\/]/, "").trim();
  if (base.length === 0) {
    throw new Error("Invalid filename");
  }
  if (!SAFE_FILENAME_REGEX.test(base)) {
    return base.replace(/[^a-zA-Z0-9._-]/g, "_");
  }
  return base;
}

const ALLOWED_STATUSES = ["pending", "confirmed", "shipped", "cancelled"] as const;

export function validateOrderStatus(status: unknown): "pending" | "confirmed" | "shipped" | "cancelled" {
  if (typeof status !== "string" || !ALLOWED_STATUSES.includes(status as (typeof ALLOWED_STATUSES)[number])) {
    throw new Error("Invalid order status");
  }
  return status as (typeof ALLOWED_STATUSES)[number];
}

const MAX_TITLE_LEN = 200;
const MAX_DESC_LEN = 2000;

export function validateMachineryTitle(title: unknown): string {
  if (typeof title !== "string") throw new Error("Title must be a string");
  const t = title.trim();
  if (t.length === 0 || t.length > MAX_TITLE_LEN) {
    throw new Error("Title must be 1–200 characters");
  }
  return t;
}

export function validateMachineryDescription(desc: unknown): string {
  if (typeof desc !== "string") throw new Error("Description must be a string");
  const d = desc.trim();
  if (d.length > MAX_DESC_LEN) throw new Error("Description too long");
  return d;
}

export function validatePrice(price: unknown): number {
  const n = Number(price);
  if (!Number.isFinite(n) || n < 0) throw new Error("Price must be a non-negative number");
  return Math.round(n * 100) / 100;
}

export function validateMongoId(id: unknown): string {
  if (typeof id !== "string" || id.length !== 24 || !/^[a-f0-9]+$/i.test(id)) {
    throw new Error("Invalid ID");
  }
  return id;
}

const MAX_SEARCH_LEN = 100;

/** Returns sanitized search string for title regex; empty string if invalid. */
export function sanitizeSearchQuery(q: unknown): string {
  if (q == null || q === "") return "";
  const s = typeof q === "string" ? q.trim() : String(q).trim();
  if (s.length > MAX_SEARCH_LEN) return s.slice(0, MAX_SEARCH_LEN);
  return s;
}

/** Returns numeric price from query param or null if invalid. */
export function parsePriceParam(value: unknown): number | null {
  if (value == null || value === "") return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}
