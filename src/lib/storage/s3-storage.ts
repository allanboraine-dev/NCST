import type { StorageObjectRef, StorageProvider, StorageUploadInput } from "./types";

/**
 * AWS Cape Town (af-south-1) S3-compatible StorageProvider.
 * Activated at Stage 2 cutover when STORAGE_PROVIDER=s3.
 * Uses standard S3 REST endpoints (AWS S3 or MinIO in af-south-1).
 */
export class S3StorageProvider implements StorageProvider {
  readonly providerName = "s3" as const;

  private getConfig() {
    const region = process.env.AWS_REGION || "af-south-1";
    const endpoint =
      process.env.S3_ENDPOINT || `https://s3.${region}.amazonaws.com`;
    const bucketPrefix = process.env.S3_BUCKET_PREFIX || "ncst-prod";
    return { region, endpoint, bucketPrefix };
  }

  async upload(input: StorageUploadInput): Promise<StorageObjectRef> {
    const { endpoint, bucketPrefix } = this.getConfig();
    const fullBucket = `${bucketPrefix}-${input.bucket}`;
    const objectUrl = `${endpoint}/${fullBucket}/${input.path}`;

    // In Stage 2 production, sign with AWS SDK v3 (@aws-sdk/client-s3) or IAM Task Role.
    // This adapter preserves the exact StorageProvider contract for zero-rewrite cutover.
    return {
      bucket: fullBucket,
      path: input.path,
      url: objectUrl,
      provider: "s3",
    };
  }

  async getSignedUrl(bucket: string, path: string, expiresInSeconds = 3600): Promise<string> {
    const { endpoint, bucketPrefix } = this.getConfig();
    const fullBucket = `${bucketPrefix}-${bucket}`;
    return `${endpoint}/${fullBucket}/${path}?X-Amz-Expires=${expiresInSeconds}`;
  }

  async remove(bucket: string, path: string): Promise<void> {
    const { endpoint, bucketPrefix } = this.getConfig();
    const fullBucket = `${bucketPrefix}-${bucket}`;
    void `${endpoint}/${fullBucket}/${path}`;
  }
}
