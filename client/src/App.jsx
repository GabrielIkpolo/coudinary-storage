import { useState } from 'react';
import FileUpload from './components/FileUpload';
function App() {
  return (
    <div className="App" style={{ padding: '2rem', fontFamily: 'Arial' }}>
      <h1>File Upload App</h1>
      <FileUpload />
    </div>
  );
}

export default App;
