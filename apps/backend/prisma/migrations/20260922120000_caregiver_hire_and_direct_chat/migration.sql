-- CreateEnum
CREATE TYPE "CaregiverHireStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED');

-- CreateTable
CREATE TABLE "CaregiverHireRequest" (
    "id" TEXT NOT NULL,
    "titular_user_id" TEXT NOT NULL,
    "caregiver_user_id" TEXT NOT NULL,
    "requested_by_user_id" TEXT NOT NULL,
    "day_of_week" INTEGER NOT NULL,
    "start_minutes" INTEGER NOT NULL,
    "end_minutes" INTEGER NOT NULL,
    "status" "CaregiverHireStatus" NOT NULL DEFAULT 'PENDING',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "responded_at" TIMESTAMP(3),

    CONSTRAINT "CaregiverHireRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CaregiverDirectMessage" (
    "id" TEXT NOT NULL,
    "titular_user_id" TEXT NOT NULL,
    "caregiver_user_id" TEXT NOT NULL,
    "author_user_id" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CaregiverDirectMessage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CaregiverHireRequest_caregiver_user_id_status_idx" ON "CaregiverHireRequest"("caregiver_user_id", "status");

-- CreateIndex
CREATE INDEX "CaregiverHireRequest_titular_user_id_status_idx" ON "CaregiverHireRequest"("titular_user_id", "status");

-- CreateIndex
CREATE INDEX "CaregiverDirectMessage_titular_user_id_caregiver_user_id_cr_idx" ON "CaregiverDirectMessage"("titular_user_id", "caregiver_user_id", "created_at");

-- AddForeignKey
ALTER TABLE "CaregiverHireRequest" ADD CONSTRAINT "CaregiverHireRequest_titular_user_id_fkey" FOREIGN KEY ("titular_user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaregiverHireRequest" ADD CONSTRAINT "CaregiverHireRequest_caregiver_user_id_fkey" FOREIGN KEY ("caregiver_user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaregiverDirectMessage" ADD CONSTRAINT "CaregiverDirectMessage_titular_user_id_fkey" FOREIGN KEY ("titular_user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaregiverDirectMessage" ADD CONSTRAINT "CaregiverDirectMessage_caregiver_user_id_fkey" FOREIGN KEY ("caregiver_user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaregiverDirectMessage" ADD CONSTRAINT "CaregiverDirectMessage_author_user_id_fkey" FOREIGN KEY ("author_user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
