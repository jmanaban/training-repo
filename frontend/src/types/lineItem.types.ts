export interface InvoiceLineItemsProps {
    invoiceId: string
}
  
export interface LineItem {
    id: string
    description: string
    amount: number
}