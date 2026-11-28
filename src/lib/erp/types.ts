export interface ErpInvoicePayload {
  smmeId: string;
  customerName: string;
  vatNumber?: string | null;
  lineItems: Array<{
    itemCode: string;
    description: string;
    qty: number;
    rateZar: number;
  }>;
  postingDate: string;
}

export interface ErpSyncResult {
  synced: boolean;
  erpSystem: "erpnext_v16" | "mvp_noop";
  externalDocId: string;
  message: string;
}

export interface ErpHealthStatus {
  connected: boolean;
  erpSystem: "erpnext_v16" | "mvp_noop";
  endpoint?: string;
  capabilities: Array<"GL" | "VAT" | "Procurement" | "Stock" | "Payroll_HR">;
}

/**
 * Clean service boundary for ERPNext v16 (Accounting, GL, VAT, Procurement, Stock, Payroll/HR).
 * MVP runs with MockErpSyncAdapter; Stage 2 AWS Cape Town cutover sets ERP_PROVIDER=erpnext_v16.
 */
export interface ErpSyncAdapter {
  healthCheck(): Promise<ErpHealthStatus>;
  syncSalesInvoice(payload: ErpInvoicePayload): Promise<ErpSyncResult>;
  syncVendorCompliance(smmeId: string, taxNo: string, bbbeeLevel: number): Promise<ErpSyncResult>;
}
