CREATE TABLE "PanicEventParticipant" (
    "id" TEXT NOT NULL,
    "panic_event_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PanicEventParticipant_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PanicEventRoomMessage" (
    "id" TEXT NOT NULL,
    "panic_event_id" TEXT NOT NULL,
    "author_user_id" TEXT,
    "author_role" TEXT NOT NULL,
    "author_name" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "channel" TEXT NOT NULL DEFAULT 'GROUP',
    "pair_low_user_id" TEXT,
    "pair_high_user_id" TEXT,
    "samu_message_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PanicEventRoomMessage_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PanicEventParticipant_panic_event_id_user_id_key" ON "PanicEventParticipant"("panic_event_id", "user_id");
CREATE INDEX "PanicEventParticipant_user_id_idx" ON "PanicEventParticipant"("user_id");
CREATE UNIQUE INDEX "PanicEventRoomMessage_samu_message_id_key" ON "PanicEventRoomMessage"("samu_message_id");
CREATE INDEX "PanicEventRoomMessage_panic_event_id_channel_created_at_idx" ON "PanicEventRoomMessage"("panic_event_id", "channel", "created_at");
CREATE INDEX "PanicEventRoomMessage_panic_event_id_pair_low_user_id_pair_high_user_id_created_at_idx" ON "PanicEventRoomMessage"("panic_event_id", "pair_low_user_id", "pair_high_user_id", "created_at");

ALTER TABLE "PanicEventParticipant" ADD CONSTRAINT "PanicEventParticipant_panic_event_id_fkey" FOREIGN KEY ("panic_event_id") REFERENCES "PanicEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PanicEventParticipant" ADD CONSTRAINT "PanicEventParticipant_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PanicEventRoomMessage" ADD CONSTRAINT "PanicEventRoomMessage_panic_event_id_fkey" FOREIGN KEY ("panic_event_id") REFERENCES "PanicEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PanicEventRoomMessage" ADD CONSTRAINT "PanicEventRoomMessage_author_user_id_fkey" FOREIGN KEY ("author_user_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
