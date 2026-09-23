ALTER TABLE "User" ADD COLUMN "room_tool_enabled" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "User" ADD COLUMN "room_join_enabled" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "User" ADD COLUMN "room_private_enabled" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "PanicEvent" ADD COLUMN "public_code" TEXT;
CREATE UNIQUE INDEX "PanicEvent_public_code_key" ON "PanicEvent"("public_code");
