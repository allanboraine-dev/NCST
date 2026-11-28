import { S3StorageProvider } from "./s3-storage";
import { SupabaseStorageProvider } from "./supabase-storage";
import type { StorageProvider } from "./types";

export function getStorageProvider(): StorageProvider {
  const mode = process.env.STORAGE_PROVIDER || "supabase";
  if (mode === "s3") {
    return new S3StorageProvider();
  }
  return new SupabaseStorageProvider();
}

export type { StorageObjectRef, StorageProvider, StorageUploadInput } from "./types";
