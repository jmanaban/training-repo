// Compile-time proof that illegal transitions don't type-check. No runtime
// behavior lives here — `tsc -b` is the test runner for this file.
import { transition } from './invoiceLifecycle'
import type { TransitionInput } from './invoiceLifecycle'
import type { DraftInvoice, PaidInvoice, PendingInvoice } from '../types/invoice.types'

declare const draft: DraftInvoice
declare const pending: PendingInvoice
declare const paid: PaidInvoice

const issueInput: TransitionInput<'draft', 'pending'> = { issuedAt: '2026-08-14', dueAt: '2026-09-13' }
const payInput: TransitionInput<'pending', 'paid'> = { paidAt: '2026-08-20', paymentReference: 'ch_1234' }

export const issued: PendingInvoice = transition(draft, 'pending', issueInput)
export const settled: PaidInvoice = transition(pending, 'paid', payInput)

// @ts-expect-error draft cannot skip straight to paid
export const skipsPending = transition(draft, 'paid', payInput)

// @ts-expect-error paid is terminal
export const reopened = transition(paid, 'pending', issueInput)

// @ts-expect-error archived is not a real status
export const wrongStatus = transition(pending, 'archived', {})
