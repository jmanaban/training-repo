// The invoice lifecycle modeled as a discriminated union on `status`: each
// state below carries only the fields that actually exist in that state.
export interface InvoiceBase {
    readonly id: string
    readonly number: string
    readonly customerId: string
    readonly currency: string
    readonly createdAt: string
}

export interface DraftInvoice extends InvoiceBase {
    readonly status: 'draft'
}

export interface PendingInvoice extends InvoiceBase {
    readonly status: 'pending'
    readonly issuedAt: string
    readonly dueAt: string
}

export interface PaidInvoice extends InvoiceBase {
    readonly status: 'paid'
    readonly issuedAt: string
    readonly dueAt: string
    readonly paidAt: string
    readonly paymentReference: string
}

export interface VoidInvoice extends InvoiceBase {
    readonly status: 'void'
    readonly issuedAt: string
    readonly voidedAt: string
    readonly voidReason: string
}

export type Invoice = DraftInvoice | PendingInvoice | PaidInvoice | VoidInvoice

export type InvoiceStatus = Invoice['status']

export type InvoiceInState<S extends InvoiceStatus> = Extract<Invoice, { status: S }>