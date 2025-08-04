import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

import OntologyFlow from './OntologyFlow';

function App() {
  return (
    <div  style={{ width: '100vw', height: '100vh', padding: 20 }}>
      <h2>React Flow – визуализация онтологии</h2>
      <OntologyFlow />
    </div>
  );
}

export default App
