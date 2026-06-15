-- CreateTable
CREATE TABLE "AppRelease" (
    "id" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "variant" TEXT NOT NULL,
    "artifact_kind" TEXT NOT NULL,
    "format" TEXT NOT NULL,
    "store_target" TEXT,
    "version" TEXT NOT NULL,
    "build_number" INTEGER NOT NULL,
    "file_name" TEXT NOT NULL,
    "storage_key" TEXT NOT NULL,
    "file_size" INTEGER NOT NULL,
    "sha256" TEXT NOT NULL,
    "release_notes" TEXT,
    "store_upload_status" TEXT,
    "target_audience" TEXT NOT NULL DEFAULT 'ALL',
    "published" BOOLEAN NOT NULL DEFAULT false,
    "published_at" TIMESTAMP(3),
    "uploaded_by_id" TEXT,
    "source" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AppRelease_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AppRelease_artifact_kind_published_platform_variant_idx" ON "AppRelease"("artifact_kind", "published", "platform", "variant");

-- CreateIndex
CREATE INDEX "AppRelease_platform_format_build_number_idx" ON "AppRelease"("platform", "format", "build_number");

-- AddForeignKey
ALTER TABLE "AppRelease" ADD CONSTRAINT "AppRelease_uploaded_by_id_fkey" FOREIGN KEY ("uploaded_by_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
