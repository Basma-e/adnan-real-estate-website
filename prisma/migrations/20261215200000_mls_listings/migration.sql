-- CreateTable
CREATE TABLE "MlsListing" (
    "listingKey" TEXT NOT NULL,
    "mlsNumber" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT '',
    "price" INTEGER NOT NULL DEFAULT 0,
    "address" TEXT NOT NULL DEFAULT '',
    "city" TEXT NOT NULL DEFAULT '',
    "province" TEXT NOT NULL DEFAULT '',
    "postalCode" TEXT NOT NULL DEFAULT '',
    "community" TEXT NOT NULL DEFAULT '',
    "propertyType" TEXT NOT NULL DEFAULT '',
    "structureType" TEXT NOT NULL DEFAULT '',
    "beds" INTEGER NOT NULL DEFAULT 0,
    "baths" INTEGER NOT NULL DEFAULT 0,
    "halfBaths" INTEGER NOT NULL DEFAULT 0,
    "sqft" INTEGER NOT NULL DEFAULT 0,
    "lotSize" TEXT NOT NULL DEFAULT '',
    "yearBuilt" INTEGER NOT NULL DEFAULT 0,
    "taxes" INTEGER NOT NULL DEFAULT 0,
    "parking" TEXT NOT NULL DEFAULT '',
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "remarks" TEXT NOT NULL DEFAULT '',
    "photos" TEXT NOT NULL DEFAULT '[]',
    "listingUrl" TEXT NOT NULL DEFAULT '',
    "officeKey" TEXT NOT NULL DEFAULT '',
    "officeName" TEXT NOT NULL DEFAULT '',
    "listedAt" TIMESTAMP(3),
    "modifiedAt" TIMESTAMP(3),
    "syncedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MlsListing_pkey" PRIMARY KEY ("listingKey")
);

-- CreateTable
CREATE TABLE "MlsOffice" (
    "officeKey" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MlsOffice_pkey" PRIMARY KEY ("officeKey")
);

-- CreateTable
CREATE TABLE "MlsSyncState" (
    "id" TEXT NOT NULL,
    "value" TEXT NOT NULL DEFAULT '{}',
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MlsSyncState_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MlsListing_city_idx" ON "MlsListing"("city");

-- CreateIndex
CREATE INDEX "MlsListing_price_idx" ON "MlsListing"("price");

-- CreateIndex
CREATE INDEX "MlsListing_listedAt_idx" ON "MlsListing"("listedAt");
