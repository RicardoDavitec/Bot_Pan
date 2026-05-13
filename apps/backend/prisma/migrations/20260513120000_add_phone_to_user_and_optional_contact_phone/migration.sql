-- Add phone field to User table
ALTER TABLE "users" ADD COLUMN "phone" TEXT;

-- Make EmergencyContact.phone optional (nullable)
ALTER TABLE "emergency_contacts" ALTER COLUMN "phone" DROP NOT NULL;
