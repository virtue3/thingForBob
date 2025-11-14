import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import TesterPage from './tester.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TesterPage />
  </StrictMode>,
)
