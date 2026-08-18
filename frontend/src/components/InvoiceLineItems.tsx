import { useFetchLineItemsQuery } from "../services"
import type { InvoiceLineItemsProps, LineItem } from "../types/lineItem.types"

export default function InvoiceLineItems({ invoiceId }: InvoiceLineItemsProps) {
  const { data: lineItems, isLoading, isError } = useFetchLineItemsQuery(invoiceId)

  if (!invoiceId) return <div>No invoice ID provided</div>
  if (isLoading) return <div>Loading line items...</div>
  if (isError) return <div>Error fetching line items</div>
  if (!(lineItems?.length)) return <div>Empty line items</div>

  return (
    <table>
      {lineItems.map((item: LineItem) => (
        <tr key={item.id}>
          <td>{item.description}</td>
          <td>{item.amount}</td>
        </tr>
      ))}
    </table>
  )
}
