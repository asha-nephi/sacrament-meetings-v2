import { neon } from "@neondatabase/serverless";
import type { SacramentMeeting } from "./types";

export const ITEMS_PER_PAGE = 5;

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set");
  }
  return neon(url);
}

const MEETING_COLUMNS = `
  id,
  to_char(date, 'YYYY-MM-DD') AS "date",
  meeting_type                AS "meetingType",
  presiding, conducting, announcements,
  opening_hymn                AS "openingHymn",
  opening_prayer              AS "openingPrayer",
  ward_business               AS "wardBusiness",
  stake_business              AS "stakeBusiness",
  sacrament_hymn              AS "sacramentHymn",
  speakers,
  closing_hymn                AS "closingHymn",
  closing_prayer              AS "closingPrayer"
`;

export async function getMeetings(
  query: string = "",
  currentPage: number = 1,
  date?: string | null,
): Promise<SacramentMeeting[]> {
  const sql = getSql();

  if (date) {
    const rows = await sql.query(
      `SELECT ${MEETING_COLUMNS} FROM meetings WHERE date = $1 ORDER BY date DESC`,
      [date],
    );
    return rows as unknown as SacramentMeeting[];
  }

  const searchTerm = `%${query}%`;
  const offset = (currentPage - 1) * ITEMS_PER_PAGE;

  const rows = await sql.query(
    `SELECT ${MEETING_COLUMNS}
     FROM meetings
     WHERE presiding ILIKE $1
        OR conducting ILIKE $1
        OR meeting_type ILIKE $1
        OR speakers::text ILIKE $1
     ORDER BY date DESC
     LIMIT $2 OFFSET $3`,
    [searchTerm, ITEMS_PER_PAGE, offset],
  );
  return rows as unknown as SacramentMeeting[];
}

export async function getMeetingsTotalPages(
  query: string = "",
): Promise<number> {
  const sql = getSql();
  const searchTerm = `%${query}%`;

  const rows = await sql.query(
    `SELECT COUNT(*) FROM meetings
     WHERE presiding ILIKE $1
        OR conducting ILIKE $1
        OR meeting_type ILIKE $1
        OR speakers::text ILIKE $1`,
    [searchTerm],
  );
  return Math.ceil(Number(rows[0].count) / ITEMS_PER_PAGE);
}

export async function getMeetingById(
  id: number,
): Promise<SacramentMeeting | null> {
  const sql = getSql();

  const rows = await sql.query(
    `SELECT ${MEETING_COLUMNS} FROM meetings WHERE id = $1`,
    [id],
  );
  return (rows[0] as unknown as SacramentMeeting) ?? null;
}

export type MeetingInput = Omit<SacramentMeeting, "id">;

function toParams(data: MeetingInput) {
  return [
    data.date,
    data.meetingType,
    data.presiding,
    data.conducting,
    data.announcements ?? [],
    JSON.stringify(data.openingHymn),
    data.openingPrayer,
    JSON.stringify(data.wardBusiness),
    data.stakeBusiness,
    JSON.stringify(data.sacramentHymn),
    JSON.stringify(data.speakers),
    JSON.stringify(data.closingHymn),
    data.closingPrayer,
  ];
}

export async function addMeeting(data: MeetingInput): Promise<number> {
  const sql = getSql();

  const rows = await sql.query(
    `INSERT INTO meetings (
       date, meeting_type, presiding, conducting, announcements,
       opening_hymn, opening_prayer, ward_business, stake_business,
       sacrament_hymn, speakers, closing_hymn, closing_prayer
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
     RETURNING id`,
    toParams(data),
  );

  return Number(rows[0].id);
}

export async function updateMeeting(
  id: number,
  data: MeetingInput,
): Promise<boolean> {
  const sql = getSql();

  const rows = await sql.query(
    `UPDATE meetings SET
       date = $2, meeting_type = $3, presiding = $4, conducting = $5,
       announcements = $6, opening_hymn = $7, opening_prayer = $8,
       ward_business = $9, stake_business = $10, sacrament_hymn = $11,
       speakers = $12, closing_hymn = $13, closing_prayer = $14
     WHERE id = $1
     RETURNING id`,
    [id, ...toParams(data)],
  );

  return rows.length > 0;
}

export async function deleteMeeting(id: number): Promise<boolean> {
  const sql = getSql();

  const rows = await sql.query(
    `DELETE FROM meetings WHERE id = $1 RETURNING id`,
    [id],
  );

  return rows.length > 0;
}
