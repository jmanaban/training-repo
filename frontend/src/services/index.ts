import {
    useQuery,
    type UseQueryResult,
  } from '@tanstack/react-query'
import type { LineItem } from '../types/lineItem.types';

export const useFetchLineItemsQuery = (invoiceId: string): UseQueryResult<LineItem[], Error> => {
    return useQuery({
        queryKey: ['lineItems', invoiceId],
        queryFn: (): Promise<LineItem[]> =>
            fetch(`${import.meta.env.VITE_BACKEND_URL}/api/line-items/${invoiceId}`)
                .then((res: Response) => {
                    if (!res.ok) throw new Error(`Failed to fetch line items: ${res.status}`)
                    return res.json()
                })
                .then((body: { data: LineItem[] }) => body.data),
        retry: 1,
    })
}