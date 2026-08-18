// Validates raw network responses before they're allowed to claim an Invoice
// or LineItem type. The only place `unknown` becomes trusted data.
import { DecodeError } from './client'
import type { Invoice, InvoiceBase, InvoiceStatus } from '../types/invoice.types'
import type { LineItem } from '../types/lineItem.types'
import { INVOICE_TRANSITIONS } from '../domain/invoiceLifecycle'

function record(value: unknown): Record<string, unknown> {
    if (typeof value !== 'object' || value === null) throw new DecodeError('expected an object')
    return value as Record<string, unknown>
}

function str(source: Record<string, unknown>, key: string): string {
    const value = source[key]
    if (typeof value !== 'string') throw new DecodeError(`expected ${key} to be a string`)
    return value
}

function num(source: Record<string, unknown>, key: string): number {
    const value = source[key]
    if (typeof value !== 'number') throw new DecodeError(`expected ${key} to be a number`)
    return value
}

function status(value: unknown): InvoiceStatus {
    if (typeof value !== 'string' || !(value in INVOICE_TRANSITIONS)) {
        throw new DecodeError(`unknown invoice status ${String(value)}`)
    }
    return value as InvoiceStatus
}

function base(source: Record<string, unknown>): InvoiceBase {
    return {
        id: str(source, 'id'),
        number: str(source, 'number'),
        customerId: str(source, 'customerId'),
        currency: str(source, 'currency'),
        createdAt: str(source, 'createdAt'),
    }
}

export function decodeInvoice(raw: unknown): Invoice {
    const source = record(raw)
    const shared = base(source)

    switch (status(source.status)) {
        case 'draft':
            return { ...shared, status: 'draft' }
        case 'pending':
            return { ...shared, status: 'pending', issuedAt: str(source, 'issuedAt'), dueAt: str(source, 'dueAt') }
        case 'paid':
            return {
                ...shared,
                status: 'paid',
                issuedAt: str(source, 'issuedAt'),
                dueAt: str(source, 'dueAt'),
                paidAt: str(source, 'paidAt'),
                paymentReference: str(source, 'paymentReference'),
            }
        case 'void':
            return {
                ...shared,
                status: 'void',
                issuedAt: str(source, 'issuedAt'),
                voidedAt: str(source, 'voidedAt'),
                voidReason: str(source, 'voidReason'),
            }
    }
}

export function decodeInvoiceEnvelope(raw: unknown): Invoice {
    return decodeInvoice(record(raw).data)
}

export function decodeInvoiceListEnvelope(raw: unknown): Invoice[] {
    const list = record(raw).data
    if (!Array.isArray(list)) throw new DecodeError('expected an array')
    return list.map(decodeInvoice)
}

export function decodeLineItem(raw: unknown): LineItem {
    const source = record(raw)
    return { id: str(source, 'id'), description: str(source, 'description'), amount: num(source, 'amount') }
}

export function decodeLineItemListEnvelope(raw: unknown): LineItem[] {
    const list = record(raw).data
    if (!Array.isArray(list)) throw new DecodeError('expected an array')
    return list.map(decodeLineItem)
}
