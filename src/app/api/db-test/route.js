import { pool } from "@/lib/db/pool";

export async function GET() {
  try {
    const result = await pool.query("SELECT NOW()");

    return Response.json({
      success: true,
      time: result.rows[0].now,
    });
  } catch (error) {
    console.error(error);

    return Response.json(
      { success: false, message: "Database connection failed" },
      { status: 500 },
    );
  }
}
