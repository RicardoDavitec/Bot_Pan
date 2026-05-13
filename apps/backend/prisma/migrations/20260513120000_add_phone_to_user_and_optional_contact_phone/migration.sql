-- Add phone field to User table
ALTER TABLE "User" ADD COLUMN "phone" TEXT;

-- Make EmergencyContact.phone optional (nullable)
ALTER TABLE "EmergencyContact" ALTER COLUMN "phone" DROP NOT NULL;
