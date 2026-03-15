import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

function AppWrapper() {
  const [dataString, setDataString] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/data.csv')
      .then(response => response.text())
      .then(data => {
        setDataString(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error loading data:', error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div style={{ padding: '20px', textAlign: 'center' }}>Loading data...</div>;
  }

  return <App dataString={dataString} />;
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppWrapper />
  </StrictMode>,
)
