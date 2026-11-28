import { ErpNextV16Adapter } from "./erpnext-adapter";
import { MockErpSyncAdapter } from "./mock-adapter";
import type { ErpSyncAdapter } from "./types";

export function getErpSyncAdapter(): ErpSyncAdapter {
  if (process.env.ERP_PROVIDER === "erpnext_v16") {
    return new ErpNextV16Adapter();
  }
  return new MockErpSyncAdapter();
}

export type { ErpHealthStatus, ErpInvoicePayload, ErpSyncAdapter, ErpSyncResult } from "./types";
