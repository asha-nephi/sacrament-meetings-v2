import { neon } from "@neondatabase/serverless";

export interface BishopricUser {
  id: string;
  name: string;
  email: string;
  role: string;
  passwordHash: string;
}

const DEFAULT_BISHOPRIC_USER: BishopricUser = {
  id: "bishopric-1",
  name: "Bishop Thompson",
  email: process.env.BISHOPRIC_EMAIL ?? "bishop@ikejaward.org",
  role: "bishopric",
  passwordHash:
    process.env.BISHOPRIC_PASSWORD_HASH ??
    "$2b$10$9miwPy2FGzsbBVuEBoVQqux/z4h8kKpd/NylKVIcWz8CAk.Gqb4qG",
};

function getFallbackUser(email: string): BishopricUser | null {
  if (
    email.trim().toLowerCase() ===
    DEFAULT_BISHOPRIC_USER.email.trim().toLowerCase()
  ) {
    return DEFAULT_BISHOPRIC_USER;
  }
  return null;
}

export async function getUserByEmail(
  email: string,
): Promise<BishopricUser | null> {
  const normalizedEmail = email.trim().toLowerCase();
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    return getFallbackUser(normalizedEmail);
  }

  try {
    const sql = neon(databaseUrl);
    const rows = await sql.query(
      `SELECT id::text AS "id", name, email, role, password_hash AS "passwordHash"
       FROM users
       WHERE LOWER(email) = $1
       LIMIT 1`,
      [normalizedEmail],
    );

    const row = rows[0] as unknown as BishopricUser | undefined;
    if (row) {
      return row;
    }

    // If the users table exists but is empty, allow the seeded bishopric account.
    const countRows = await sql.query(`SELECT COUNT(*) AS count FROM users`);
    if (Number(countRows[0]?.count ?? 0) === 0) {
      return getFallbackUser(normalizedEmail);
    }

    return null;
  } catch (error) {
    // Gracefully fall back if the optional users table has not been migrated yet.
    const pgCode =
      typeof error === "object" && error !== null && "code" in error
        ? String((error as { code?: unknown }).code)
        : "";
    if (pgCode === "42P01") {
      return getFallbackUser(normalizedEmail);
    }
    console.error("Failed to query users table:", error);
    return getFallbackUser(normalizedEmail);
  }
}
