import type { ErpHealthStatus, ErpInvoicePayload, ErpSyncAdapter, ErpSyncResult } from "./types";

export class MockErpSyncAdapter implements ErpSyncAdapter {
  async healthCheck(): Promise<ErpHealthStatus> {
    return {
      connected: true,
      erpSystem: "mvp_noop",
      capabilities: ["GL", "VAT", "Procurement", "Stock", "Payroll_HR"],
    };
  }

  async syncSalesInvoice(payload: ErpInvoicePayload): Promise<ErpSyncResult> {
    return {
      synced: true,
      erpSystem: "mvp_noop",
      externalDocId: `MVP-INV-${payload.smmeId.slice(0, 6).toUpperCase()}`,
      message: "MVP Staging: queued cleanly behind ErpSyncAdapter boundary for ERPNext v16.",
    };
  }

  async syncVendorCompliance(
    smmeId: string,
    _taxNo: string,
    bbbeeLevel: number
  ): Promise<ErpSyncResult> {
    return {
      synced: true,
      erpSystem: "mvp_noop",
      externalDocId: `MVP-COMP-${smmeId.slice(0, 6).toUpperCase()}`,
      message: `MVP Staging: B-BBEE Level ${bbbeeLevel} compliance recorded.`,
    };
  }
}
