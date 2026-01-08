import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css' // 👈 ВОТ ЭТА СТРОЧКА ДОЛЖНА БЫТЬ ТУТ!

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)