// Imports Legacy_Weights.csv into a user's body weight entries.
//
//   node legacyWeights.js <username>          shows what would be imported
//   node legacyWeights.js <username> --save   imports it
//
// Uses the database in DATABASE_URL. Safe to run again: days that already have
// an entry, even a deleted one, are skipped.

import { readFile } from "fs/promises";
import prisma from "./src/prisma.js";

const filePath = new URL("./Legacy_Weights.csv", import.meta.url);

const dayKey = (date) => date.toISOString().slice(0, 10);

// Columns: Date (MM/DD/YYYY), Weight, Last Updated, Deleted
const parseRow = (line, lineNumber) => {
  const [date, weight, , deleted] = line.split(",").map((s) => s.trim());
  const [, month, day, year] = date.match(/^(\d{2})\/(\d{2})\/(\d{4})$/) ?? [];
  // Midnight UTC, the same as weights logged on the website
  const loggedAt = new Date(`${year}-${month}-${day}T00:00:00Z`);
  const weightLbs = Number(weight);

  if (
    isNaN(loggedAt) ||
    dayKey(loggedAt) !== `${year}-${month}-${day}` ||
    !(weightLbs > 0)
  ) {
    throw new Error(`Line ${lineNumber} can't be read: ${line}`);
  }
  return { loggedAt, weightLbs, isDeleted: deleted === "true" };
};

async function importWeights(username, shouldSave) {
  const user = await prisma.users.findUnique({
    where: { username },
    select: { id: true },
  });
  if (!user) throw new Error(`No user named "${username}"`);

  const lines = (await readFile(filePath, "utf8")).trim().split(/\r?\n/);
  const rows = lines
    .slice(1)
    .map((line, i) => parseRow(line, i + 2))
    .filter((row) => !row.isDeleted);

  const existing = await prisma.body_weight_entries.findMany({
    where: { userId: user.id },
    select: { loggedAt: true },
  });
  const loggedDays = new Set(existing.map((entry) => dayKey(entry.loggedAt)));
  const newRows = rows.filter((row) => !loggedDays.has(dayKey(row.loggedAt)));

  console.log(`Database: ${new URL(process.env.DATABASE_URL).hostname}`);
  console.log(`User: ${username} (id ${user.id})`);
  console.log(`In the file: ${rows.length}`);
  console.log(`Skipped, day already logged: ${rows.length - newRows.length}`);

  if (!shouldSave) {
    console.log(`Would import: ${newRows.length}. Add --save to import.`);
    return;
  }

  // A single statement, so either everything is imported or nothing is
  const { count } = await prisma.body_weight_entries.createMany({
    data: newRows.map(({ loggedAt, weightLbs }) => ({
      userId: user.id,
      loggedAt,
      weightLbs,
    })),
  });
  console.log(`Imported: ${count}`);
}

const [username, flag] = process.argv.slice(2);

try {
  if (!username || (flag && flag !== "--save")) {
    throw new Error("Usage: node legacyWeights.js <username> [--save]");
  }
  await importWeights(username, flag === "--save");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
