import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export function requireDatabaseUrl() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString?.trim()) {
    throw new Error("DATABASE_URL is not set");
  }
  return connectionString;
}

export function getDb() {
  const sql = neon(requireDatabaseUrl());
  return drizzle(sql, { schema });
}
