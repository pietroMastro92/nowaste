import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { initializeStore } from './store/useAppStore';
import LoadingSpinner from './components/common/LoadingSpinner';
import './styles/index.css';

// Create root element
const root = ReactDOM.createRoot(document.getElementById('root')!);

// Show loading spinner while initializing
root.render(
  <React.StrictMode>
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      background: 'linear-gradient(135deg, #FF6B6B 0%, #FE4040 100%)'
    }}>
      <div style={{ textAlign: 'center', color: 'white' }}>
        <LoadingSpinner />
        <p style={{ marginTop: '1rem', fontSize: '1.2rem' }}>Initializing NoWasté...</p>
      </div>
    </div>
  </React.StrictMode>
);

// Initialize store and then render the actual app
const initializeApp = async () => {
  try {
    console.log('🚀 Starting app initialization...');
    
    // Wait for store initialization to complete
    await initializeStore();
    
    console.log('✅ App initialization completed successfully');
    
    // Now render the actual app
    root.render(
      <React.StrictMode>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </React.StrictMode>
    );
    
  } catch (error) {
    console.error('❌ Failed to initialize app:', error);
    
    // Show error screen
    root.render(
      <React.StrictMode>
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column',
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          background: 'linear-gradient(135deg, #FF6B6B 0%, #FE4040 100%)',
          color: 'white',
          textAlign: 'center',
          padding: '2rem'
        }}>
          <h1>⚠️ Initialization Failed</h1>
          <p style={{ marginBottom: '2rem' }}>Unable to initialize the application.</p>
          <button 
            onClick={() => window.location.reload()} 
            style={{
              background: 'white',
              color: '#FE4040',
              border: 'none',
              padding: '1rem 2rem',
              borderRadius: '0.5rem',
              fontSize: '1rem',
              cursor: 'pointer'
            }}
          >
            Retry
          </button>
        </div>
      </React.StrictMode>
    );
  }
};

// Start initialization
initializeApp(); 