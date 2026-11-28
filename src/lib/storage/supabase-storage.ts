import { createClient } from "@supabase/supabase-js";
import type { StorageObjectRef, StorageProvider, StorageUploadInput } from "./types";

export class SupabaseStorageProvider implements StorageProvider {
  readonly providerName = "supabase" as const;

  private getClient() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) {
      throw new Error("Supabase Storage env vars are not configured.");
    }
    return createClient(url, key);
  }

  async upload(input: StorageUploadInput): Promise<StorageObjectRef> {
    const client = this.getClient();
    const { error } = await client.storage.from(input.bucket).upload(input.path, input.body, {
      contentType: input.contentType,
      upsert: true,
    });
    if (error) {
      throw new Error(`Supabase upload failed: ${error.message}`);
    }
    const signed = await this.getSignedUrl(input.bucket, input.path, 3600);
    return {
      bucket: input.bucket,
      path: input.path,
      url: signed,
      provider: "supabase",
    };
  }

  async getSignedUrl(bucket: string, path: string, expiresInSeconds = 3600): Promise<string> {
    const client = this.getClient();
    const { data, error } = await client.storage
      .from(bucket)
      .createSignedUrl(path, expiresInSeconds);
    if (error || !data?.signedUrl) {
      throw new Error(`Supabase signed URL failed: ${error?.message || "Unknown error"}`);
    }
    return data.signedUrl;
  }

  async remove(bucket: string, path: string): Promise<void> {
    const client = this.getClient();
    const { error } = await client.storage.from(bucket).remove([path]);
    if (error) {
      throw new Error(`Supabase remove failed: ${error.message}`);
    }
  }
}
