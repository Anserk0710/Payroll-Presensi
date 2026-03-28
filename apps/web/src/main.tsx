// Mengimpor React.
import React from 'react'

// Mengimpor ReactDOM.
import ReactDOM from 'react-dom/client'

// Mengimpor BrowserRouter.
import { BrowserRouter } from 'react-router-dom'

// Mengimpor React Query client.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// Mengimpor App dan CSS.
import App from './App'
import './index.css'

// Membuat query client global.
const queryClient = new QueryClient()

// Render aplikasi.
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </BrowserRouter>
  </React.StrictMode>,
)