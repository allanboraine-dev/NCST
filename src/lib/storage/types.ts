export interface StorageUploadInput {
  bucket: string;
  path: string;
  body: Uint8Array | Buffer | string;
  contentType: string;
}

export interface StorageObjectRef {
  bucket: string;
  path: string;
  url: string;
  provider: "supabase" | "s3";
}

export interface StorageProvider {
  readonly providerName: "supabase" | "s3";
  upload(input: StorageUploadInput): Promise<StorageObjectRef>;
  getSignedUrl(bucket: string, path: string, expiresInSeconds?: number): Promise<string>;
  remove(bucket: string, path: string): Promise<void>;
}
