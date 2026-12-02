// Baza adapteri: Turso Database (Rust'dagi SQLite). Faqat serverda ishlatiladi.
import "server-only";
import fs from "node:fs";
import path from "node:path";
import { connect } from "@tursodatabase/database";

type Row = Record<string, unknown>;
type Db = Awaited<ReturnType<typeof connect>>;

const DB_PATH = process.env.KRIPTOLAB_DB ?? path.join(process.cwd(), "data", "kriptolab.db");

const g = globalThis as unknown as { __kriptolabDb?: Promise<Db>; __kriptolabQueue?: Promise<unknown> };

async function open(): Promise<Db> {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = await connect(DB_PATH);
  const schema = fs.readFileSync(path.join(process.cwd(), "lib", "db", "schema.sql"), "utf8");
  await db.exec(schema);
  await db.exec("PRAGMA foreign_keys = ON");
  return db;
}

const getDb = () => (g.__kriptolabDb ??= open());

export async function run(sql: string, ...args: unknown[]) {
  const db = await getDb();
  return (await db.prepare(sql)).run(...args) as Promise<{ changes: number; lastInsertRowid: number | bigint }>;
}

export async function get<T = Row>(sql: string, ...args: unknown[]): Promise<T | undefined> {
  const db = await getDb();
  return (await (await db.prepare(sql)).get(...args)) as T | undefined;
}

export async function all<T = Row>(sql: string, ...args: unknown[]): Promise<T[]> {
  const db = await getDb();
  return (await (await db.prepare(sql)).all(...args)) as T[];
}

/**
 * Tranzaksiya. Bitta ulanishda parallel tranzaksiyalar aralashib ketmasligi uchun
 * ular navbat bilan bajariladi.
 */
export async function transaction<T>(fn: () => Promise<T>): Promise<T> {
  const prev = g.__kriptolabQueue ?? Promise.resolve();
  const job = prev.catch(() => {}).then(async () => {
    const db = await getDb();
    await db.exec("BEGIN");
    try {
      const r = await fn();
      await db.exec("COMMIT");
      return r;
    } catch (e) {
      await db.exec("ROLLBACK");
      throw e;
    }
  });
  g.__kriptolabQueue = job;
  return job;
}
