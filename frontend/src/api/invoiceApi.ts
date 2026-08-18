// The invoice-specific endpoints, built on the generic client and decoders.
// The only file that knows the actual API paths.
import { createApiClient } from './client'
import type { ApiResult } from './client'
import { decodeInvoiceEnvelope, decodeInvoiceListEnvelope, decodeLineItemListEnvelope } from './decoders'
import type { Invoice, InvoiceInState } from '../types/invoice.types'
import type { NextStatus, TransitionInput } from '../domain/invoiceLifecycle'
import type { LineItem } from '../types/lineItem.types'

const client = createApiClient(import.meta.env.VITE_BACKEND_URL)

export function fetchInvoices(): Promise<ApiResult<Invoice[]>> {
    return client.request({ method: 'GET', path: ['api', 'invoices'] }, decodeInvoiceListEnvelope)
}

export function fetchInvoice(invoiceId: string): Promise<ApiResult<Invoice>> {
    return client.request({ method: 'GET', path: ['api', 'invoices', invoiceId] }, decodeInvoiceEnvelope)
}

export function fetchLineItems(invoiceId: string): Promise<ApiResult<LineItem[]>> {
    return client.request({ method: 'GET', path: ['api', 'line-items', invoiceId] }, decodeLineItemListEnvelope)
}

export function requestInvoiceTransition<I extends Invoice, T extends NextStatus<I['status']>>(
    invoice: I,
    to: T,
    input: TransitionInput<I['status'], T>,
): Promise<ApiResult<InvoiceInState<T>>> {
    return client.request(
        { method: 'POST', path: ['api', 'invoices', invoice.id, 'transitions'], body: { to, ...input } },
        (raw) => decodeInvoiceEnvelope(raw) as InvoiceInState<T>,
    )
}
