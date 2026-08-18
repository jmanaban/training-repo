// The legal transitions between invoice states, and the function that performs
// them. This is the one place "which moves are allowed" is defined.
import type { Invoice, InvoiceInState, InvoiceStatus } from '../types/invoice.types'

export const INVOICE_TRANSITIONS = {
    draft: ['pending'],
    pending: ['paid', 'void'],
    paid: [],
    void: [],
} as const satisfies Record<InvoiceStatus, readonly InvoiceStatus[]>

export type NextStatus<S extends InvoiceStatus> = (typeof INVOICE_TRANSITIONS)[S][number]

export type TransitionInput<
    S extends InvoiceStatus,
    T extends NextStatus<S>,
> = Omit<InvoiceInState<T>, keyof InvoiceInState<S> | 'status'>

export class InvalidTransitionError extends Error {
    constructor(from: InvoiceStatus, to: InvoiceStatus) {
        super(`Invoice cannot move from "${from}" to "${to}"`)
    }
}

export function canTransition(from: InvoiceStatus, to: InvoiceStatus): boolean {
    const allowed: readonly InvoiceStatus[] = INVOICE_TRANSITIONS[from]
    return allowed.includes(to)
}

export function transition<I extends Invoice, T extends NextStatus<I['status']>>(
    invoice: I,
    to: T,
    input: TransitionInput<I['status'], T>,
): InvoiceInState<T> {
    if (!canTransition(invoice.status, to)) {
        throw new InvalidTransitionError(invoice.status, to)
    }
    return { ...invoice, ...input, status: to } as unknown as InvoiceInState<T>
}
