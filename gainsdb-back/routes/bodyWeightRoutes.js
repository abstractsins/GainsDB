import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import prisma from "../src/prisma.js";

const router = express.Router();

const MAX_WEIGHT_LBS = 9999.99; // the column is Decimal(6, 2)
const MAX_ID = 2147483647; // Postgres integer
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const ENTRY_FIELDS = { id: true, weightLbs: true, loggedAt: true };

// These routes take the user from the login token, never from the URL.
// The check matters: Prisma ignores an undefined userId and would match everyone.
const requireUserId = (req, res, next) => {
  if (!Number.isInteger(req.user?.id)) {
    return res.status(401).json({ error: "Please log in again" });
  }
  next();
};

const requireEntryId = (req, res, next) => {
  const entryId = Number(req.params.entryId);

  if (!Number.isInteger(entryId) || entryId < 1 || entryId > MAX_ID) {
    return res.status(400).json({ error: "Invalid weight entry id" });
  }
  req.entryId = entryId;
  next();
};

// Returns the weight rounded to 2 decimals, or null if it isn't usable
const parseWeight = (value) => {
  if (typeof value !== "number" && typeof value !== "string") return null;
  if (String(value).trim() === "") return null;

  const weight = Math.round(Number(value) * 100) / 100;
  return weight > 0 && weight <= MAX_WEIGHT_LBS ? weight : null;
};

// Accepts "2026-12-25" (stored as midnight UTC) or a full ISO timestamp with a
// time zone. Returns null for anything else, including dates in the future.
const parseLoggedAt = (value) => {
  if (typeof value !== "string") return null;

  const match = value.match(
    /^(\d{4}-\d{2}-\d{2})(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2}))?$/,
  );
  if (!match) return null;

  // Rejects days that don't exist, which Date would roll over (Feb 31 -> Mar 3)
  const day = new Date(`${match[1]}T00:00:00Z`);
  if (isNaN(day) || day.toISOString().slice(0, 10) !== match[1]) return null;

  const date = new Date(value);
  // A day of leeway, since "today" can already be tomorrow in UTC
  if (isNaN(date) || date.getTime() > Date.now() + ONE_DAY_MS) return null;
  return date;
};

const WEIGHT_ERROR = `Weight must be a number between 0.01 and ${MAX_WEIGHT_LBS}`;
const DATE_ERROR = "Date must be a valid date that is not in the future";

// Prisma returns Decimal columns as objects that turn into strings in JSON
const formatEntry = (entry) => ({
  ...entry,
  weightLbs: Number(entry.weightLbs),
});

//* Fetch weights, newest first
router.get("/weight", authMiddleware, requireUserId, async (req, res) => {
  try {
    const entries = await prisma.body_weight_entries.findMany({
      where: { userId: req.user.id, deletedAt: null },
      orderBy: [{ loggedAt: "desc" }, { id: "desc" }],
      select: ENTRY_FIELDS,
    });

    res.json(entries.map(formatEntry));
  } catch (error) {
    console.error("Database error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

//* Add weight entry
router.post("/weight", authMiddleware, requireUserId, async (req, res) => {
  const weightLbs = parseWeight(req.body.weightLbs);
  const loggedAt = parseLoggedAt(req.body.loggedAt);

  if (weightLbs === null) return res.status(400).json({ error: WEIGHT_ERROR });
  if (loggedAt === null) return res.status(400).json({ error: DATE_ERROR });

  try {
    const entry = await prisma.body_weight_entries.create({
      data: { userId: req.user.id, weightLbs, loggedAt },
      select: ENTRY_FIELDS,
    });

    res.status(201).json(formatEntry(entry));
  } catch (error) {
    console.error("Database error:", error);
    res.status(500).json({ error: "Server error" });
  }
});

//* Edit weight entry (weight, date or both)
router.patch(
  "/weight/:entryId",
  authMiddleware,
  requireUserId,
  requireEntryId,
  async (req, res) => {
    const data = {};

    if (req.body.weightLbs !== undefined) {
      data.weightLbs = parseWeight(req.body.weightLbs);
      if (data.weightLbs === null) {
        return res.status(400).json({ error: WEIGHT_ERROR });
      }
    }

    if (req.body.loggedAt !== undefined) {
      data.loggedAt = parseLoggedAt(req.body.loggedAt);
      if (data.loggedAt === null) {
        return res.status(400).json({ error: DATE_ERROR });
      }
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: "Nothing to update" });
    }

    try {
      const [entry] = await prisma.body_weight_entries.updateManyAndReturn({
        where: { id: req.entryId, userId: req.user.id, deletedAt: null },
        data,
        select: ENTRY_FIELDS,
      });

      if (!entry) {
        return res.status(404).json({ error: "Weight entry not found" });
      }

      res.json(formatEntry(entry));
    } catch (error) {
      console.error("Database error:", error);
      res.status(500).json({ error: "Server error" });
    }
  },
);

//* Remove weight entry (marks it deleted and keeps the row)
router.delete(
  "/weight/:entryId",
  authMiddleware,
  requireUserId,
  requireEntryId,
  async (req, res) => {
    try {
      const { count } = await prisma.body_weight_entries.updateMany({
        where: { id: req.entryId, userId: req.user.id, deletedAt: null },
        data: { deletedAt: new Date() },
      });

      if (count === 0) {
        return res.status(404).json({ error: "Weight entry not found" });
      }

      res.status(204).end();
    } catch (error) {
      console.error("Database error:", error);
      res.status(500).json({ error: "Server error" });
    }
  },
);

export default router;
