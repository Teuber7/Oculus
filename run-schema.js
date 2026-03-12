import { neon } from "@neondatabase/serverless";
import fs from "fs";
import path from "path";

async function runSchema() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("DATABASE_URL not found");
    return;
  }

  const sql = neon(databaseUrl);
  const schemaPath = path.join(process.cwd(), "scripts", "001-create-schema.sql");
  const schema = fs.readFileSync(schemaPath, "utf-8");

  try {
    await sql.unsafe(schema);
    console.log("Schema executed successfully");
  } catch (error) {
    console.error("Error executing schema:", error);
  }
}

runSchema();