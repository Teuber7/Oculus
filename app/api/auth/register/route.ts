import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getSQL } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const { email, password, name } = await request.json();

    if (!email || !password || !name) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const sql = getSQL();

    // Check if user already exists
    const existingUsers = await sql`
      SELECT id FROM users WHERE email = ${email}
    `;

    if (existingUsers.length > 0) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // For now, assume shop_id = 1 (default shop)
    const result = await sql`
      INSERT INTO users (email, password_hash, name, shop_id)
      VALUES (${email}, ${hashedPassword}, ${name}, 1)
      RETURNING id
    `;

    return NextResponse.json({ message: "User created", userId: result[0].id });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}