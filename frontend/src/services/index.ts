import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import { fetchLineItems } from '../api/invoiceApi'
import type { LineItem } from '../types/lineItem.types'

export function useFetchLineItemsQuery(invoiceId: string): UseQueryResult<LineItem[], Error> {
    return useQuery({
        queryKey: ['lineItems', invoiceId],
        queryFn: async () => {
            const result = await fetchLineItems(invoiceId)
            if (!result.ok) throw new Error(result.error.kind)
            return result.data
        },
        retry: 1,
    })
}