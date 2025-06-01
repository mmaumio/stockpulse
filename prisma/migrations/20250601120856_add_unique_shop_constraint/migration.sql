/*
  Warnings:

  - A unique constraint covering the columns `[shop]` on the table `StockCounterSettings` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "StockCounterSettings_shop_key" ON "StockCounterSettings"("shop");
