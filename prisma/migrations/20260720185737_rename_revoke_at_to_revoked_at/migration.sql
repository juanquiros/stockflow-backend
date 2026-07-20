/*
  Warnings:

  - You are about to drop the column `revokeAt` on the `RefreshToken` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "RefreshToken" DROP COLUMN "revokeAt",
ADD COLUMN     "revokedAt" TIMESTAMP(3);
