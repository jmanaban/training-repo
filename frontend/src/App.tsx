import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'
import InvoiceLineItems from './components/InvoiceLineItems'

const queryClient = new QueryClient()

function App() {
  const queryString = window.location.search;
  const urlParams = new URLSearchParams(queryString);

  const invoiceId =   urlParams.get('invoiceId') || '1';
  

  return (
    <QueryClientProvider client={queryClient}>
      <InvoiceLineItems invoiceId={invoiceId} />
    </QueryClientProvider>
  )
}

export default App
