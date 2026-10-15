-- S4.P10 (decisao PO 15/10/2026): configuracoes do painel no banco. O arquivo app-settings.json ficava em
-- dist/config dentro do conteiner (fora de volume) e voltava ao padrao a cada rebuild.
CREATE TABLE "app_setting" (
  "key" TEXT NOT NULL,
  "value" JSONB NOT NULL,
  "updated_at" TIMESTAMP(3) NOT NULL,
  "updated_by_id" TEXT,
  CONSTRAINT "app_setting_pkey" PRIMARY KEY ("key")
);

CREATE TABLE "user_panel_preference" (
  "user_id" TEXT NOT NULL,
  "alarm_sound_enabled" BOOLEAN NOT NULL DEFAULT true,
  "alarm_visual_enabled" BOOLEAN NOT NULL DEFAULT true,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "user_panel_preference_pkey" PRIMARY KEY ("user_id")
);
