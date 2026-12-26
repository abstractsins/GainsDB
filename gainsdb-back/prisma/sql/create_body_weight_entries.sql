-- Creates the table for body weight logging. It only adds: existing tables and
-- data aren't touched, and running it again does nothing.

CREATE TABLE IF NOT EXISTS "body_weight_entries" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "weightLbs" DECIMAL(6,2) NOT NULL,
    "loggedAt" TIMESTAMP(6) NOT NULL,
    "deletedAt" TIMESTAMP(6),

    CONSTRAINT "body_weight_entries_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "body_weight_entries_userId_fkey" FOREIGN KEY ("userId")
        REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "body_weight_entries_userId_deletedAt_loggedAt_idx"
    ON "body_weight_entries"("userId", "deletedAt", "loggedAt");
