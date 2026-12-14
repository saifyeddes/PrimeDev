import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";

/**
 * Uploaded documents are stored outside /public, so they can only be read
 * through the admin download route (which checks the admin session).
 */
export const STORAGE_DIR = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), "storage", "uploads"));

function safeExt(name: string): string {
  const ext = path.extname(name).toLowerCase();
  return /^\.[a-z0-9]{1,8}$/.test(ext) ? ext : "";
}

export async function saveUpload(folder: string, file: File): Promise<string> {
  const dir = path.join(/*turbopackIgnore: true*/ STORAGE_DIR, folder);
  await mkdir(dir, { recursive: true });
  const storedName = `${randomBytes(16).toString("hex")}${safeExt(file.name)}`;
  await writeFile(path.join(/*turbopackIgnore: true*/ dir, storedName), Buffer.from(await file.arrayBuffer()));
  return `${folder}/${storedName}`;
}

export async function readUpload(storedName: string): Promise<Buffer> {
  const full = path.resolve(/*turbopackIgnore: true*/ STORAGE_DIR, storedName);
  if (!full.startsWith(STORAGE_DIR + path.sep)) throw new Error("Invalid path");
  return readFile(full);
}

/** On hosts without a persistent disk (Render free), uploads are kept in the database. */
export function storeInDatabase(): boolean {
  return process.env.UPLOAD_STORAGE === "database";
}
