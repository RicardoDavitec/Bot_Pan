-- CreateTable
CREATE TABLE "CaregiverHealthUser" (
    "id" TEXT NOT NULL,
    "caregiver_profile_id" TEXT NOT NULL,
    "health_user_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CaregiverHealthUser_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CaregiverHealthUser_caregiver_profile_id_health_user_id_key" ON "CaregiverHealthUser"("caregiver_profile_id", "health_user_id");

-- CreateIndex
CREATE INDEX "CaregiverHealthUser_health_user_id_idx" ON "CaregiverHealthUser"("health_user_id");

-- AddForeignKey
ALTER TABLE "CaregiverHealthUser" ADD CONSTRAINT "CaregiverHealthUser_caregiver_profile_id_fkey" FOREIGN KEY ("caregiver_profile_id") REFERENCES "CaregiverProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CaregiverHealthUser" ADD CONSTRAINT "CaregiverHealthUser_health_user_id_fkey" FOREIGN KEY ("health_user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
