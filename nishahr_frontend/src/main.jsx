import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { CandidateFormProvider } from './context/CandidateFormContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CandidateFormProvider>
      <App />
    </CandidateFormProvider>
  </StrictMode>,
)