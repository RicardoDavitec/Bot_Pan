ALTER TABLE "EmergencyContact"
ADD COLUMN "leave_justification" TEXT,
ADD COLUMN "left_at" TIMESTAMP(3);

CREATE INDEX "EmergencyContact_contact_user_id_left_at_idx"
ON "EmergencyContact"("contact_user_id", "left_at");
