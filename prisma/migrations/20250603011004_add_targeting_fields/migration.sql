-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_StockCounterSettings" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "shop" TEXT NOT NULL,
    "templateText" TEXT NOT NULL DEFAULT 'Only {{variant_quantity}} remaining',
    "showBelowQty" INTEGER NOT NULL DEFAULT 10,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "animationStyle" TEXT NOT NULL DEFAULT 'none',
    "animationSpeed" TEXT NOT NULL DEFAULT 'regular',
    "targetType" TEXT NOT NULL DEFAULT 'all',
    "targetId" TEXT,
    "targetTitle" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_StockCounterSettings" ("animationSpeed", "animationStyle", "createdAt", "enabled", "id", "shop", "showBelowQty", "templateText", "updatedAt") SELECT "animationSpeed", "animationStyle", "createdAt", "enabled", "id", "shop", "showBelowQty", "templateText", "updatedAt" FROM "StockCounterSettings";
DROP TABLE "StockCounterSettings";
ALTER TABLE "new_StockCounterSettings" RENAME TO "StockCounterSettings";
CREATE UNIQUE INDEX "StockCounterSettings_shop_key" ON "StockCounterSettings"("shop");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
