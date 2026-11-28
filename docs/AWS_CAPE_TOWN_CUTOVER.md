# NCST Platform: Stage 1 (Vercel/Supabase) → Stage 2 (AWS Cape Town `af-south-1`) Cutover Guide

Prepared by **Boraine Tech (Pty) Ltd (2024/407378/07)** for **Northern Cape SMME Trust (NCST)**.

## 1. Why This Two-Stage Architecture Works
- **Stage 1 (MVP & UAT):** Runs on Vercel + Supabase using **100% synthetic demo data** (`supabase/migrations/202611280002_seed_22_smmes.sql`), avoiding any live POPIA personal data outside South Africa.
- **Stage 2 (POPIA Live Production):** Moves all compute, PostgreSQL, and object storage into **AWS Cape Town (`af-south-1`)** with zero application rewrite.

## 2. Step-by-Step Cutover Checklist

### Step A — Provision AWS Cape Town (`af-south-1`) Infrastructure
1. **Amazon RDS for PostgreSQL 16** in `af-south-1` (Multi-AZ, KMS encrypted).
2. **Amazon S3** buckets (`ncst-prod-documents`, `ncst-prod-brand-kits`) in `af-south-1` with Block Public Access enabled.
3. **Amazon ECS Fargate / EC2** running the included `Dockerfile` (which bundles `public/` and `.next/static` cleanly).
4. **ERPNext v16** self-hosted in `af-south-1` VPC for Accounting, GL, VAT, Procurement, Stock, and Payroll/HR.

### Step B — Database Migration (`pg_dump` → `pg_restore`)
All schemas, RLS policies, and helper functions in `supabase/migrations/202611280001_ncst_core_schema.sql` use standard PostgreSQL 16:
```bash
# 1. Export schema (excluding synthetic staging rows for clean production)
pg_dump "$SUPABASE_DB_URL" --schema=public --schema-only -f ncst_schema.sql

# 2. Restore into AWS RDS Cape Town (af-south-1)
psql "$AWS_RDS_DATABASE_URL" -f ncst_schema.sql
```

### Step C — Switch Environment Variables (Zero Code Changes)
Update the runtime environment variables from Stage 1 to Stage 2:
- `STORAGE_PROVIDER=s3`
- `AWS_REGION=af-south-1`
- `S3_ENDPOINT=https://s3.af-south-1.amazonaws.com`
- `S3_BUCKET_PREFIX=ncst-prod`
- `ERP_PROVIDER=erpnext_v16`
- `ERPNEXT_BASE_URL=https://erp.ncst.org.za`

### Step D — POPIA Go-Live Verification
- Confirm all live SMME onboarding captures `popia_consent_at`.
- Verify role-based PII masking (`owner_id_number`, `bank_account_number`) is active for `edo`, `kiosk_operator`, and `smme_staff`.
- Confirm `audit_logs` is append-only and monthly AI spend caps are configured per tenant.
