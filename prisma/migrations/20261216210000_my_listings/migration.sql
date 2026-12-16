-- Who listed each MLS® home, so Adnan's own listings show on his site automatically.
ALTER TABLE "MlsListing" ADD COLUMN IF NOT EXISTS "agentKeys" TEXT NOT NULL DEFAULT '';

-- Names of listing agents (looked up from the feed, Sable Realty listings only).
CREATE TABLE IF NOT EXISTS "MlsMember" (
    "memberKey" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MlsMember_pkey" PRIMARY KEY ("memberKey")
);

-- A saved copy of each of Adnan's listings, kept after it leaves the feed (so solds keep their photos).
CREATE TABLE IF NOT EXISTS "MyListing" (
    "listingKey" TEXT NOT NULL,
    "mlsNumber" TEXT NOT NULL DEFAULT '',
    "data" TEXT NOT NULL,
    "firstSeen" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeen" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MyListing_pkey" PRIMARY KEY ("listingKey")
);
CREATE INDEX IF NOT EXISTS "MyListing_mlsNumber_idx" ON "MyListing"("mlsNumber");
