**Migration Strategy**
1. use Vite + React + TS framework
2. set tsconfig.app.json strict to true
3. add the InvoiceLineItems as another component
4. define the useFetchLineItemsQuery for the InvoiceLineItems to use
5. define the types for LineItem and InvoiceLineItemsProps