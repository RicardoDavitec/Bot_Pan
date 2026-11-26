-- F1.S1.P14: canal publico "Fale conosco" (sugestao de correcao dos manuais).
CREATE TABLE "manual_feedback" (
    "id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "kind" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "contact" TEXT,
    CONSTRAINT "manual_feedback_pkey" PRIMARY KEY ("id")
);
