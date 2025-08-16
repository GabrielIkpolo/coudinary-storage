// import { useState, useEffect } from 'react';
// import axios from 'axios';

// const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '' });

// export default function FileUpload() {
//   const [file, setFile] = useState(null);
//   const [files, setFiles] = useState([]);
//   const [message, setMessage] = useState('');
//   const [loading, setLoading] = useState(false);

//   const handleFileChange = (e) => setFile(e.target.files[0] || null);

//   const fetchFiles = async () => {
//     try {
//       const res = await api.get('/api/files');
//       // const res = await axios.get('/api/files');
//       setFiles(res.data);
//     } catch (error) {
//       console.error('Failed to fetch files:', error);
//     }
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!file) return;

//     const formData = new FormData();
//     formData.append('file', file);

//     try {
//       setLoading(true);
//       const res = await api.post('/api/upload', formData, {
//         headers: { 'Content-Type': 'multipart/form-data' },
//       });
//       setMessage(res.data.message);
//       setFile(null);
//       await fetchFiles();
//     } catch (err) {
//       setMessage('Upload failed: ' + (err.response?.data?.error || err.message));
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchFiles();
//   }, []);

//   return (
//     <div>
//       <h2>File Upload</h2>
//       <form onSubmit={handleSubmit} style={{ marginBottom: '2rem' }}>
//         <div style={{ marginBottom: '1rem' }}>
//           <input type="file" onChange={handleFileChange} required />
//         </div>
//         <button
//           type="submit"
//           disabled={loading}
//           style={{ padding: '0.5rem 1rem', fontSize: '1rem' }}
//         >
//           {loading ? 'Uploading…' : 'Upload'}
//         </button>
//       </form>

//       {message && <p style={{ marginTop: '1rem', color: 'green' }}>{message}</p>}

//       <h3>Uploaded Files</h3>
//       {files.length === 0 ? (
//         <p>No files uploaded yet.</p>
//       ) : (
//         <ul style={{ listStyle: 'none', padding: 0 }}>
//           {files.map((file) => (
//             <li
//               key={file.id}
//               style={{
//                 border: '1px solid #ddd',
//                 borderRadius: '8px',
//                 padding: '1rem',
//                 marginBottom: '1rem',
//                 display: 'flex',
//                 alignItems: 'center',
//                 gap: '1rem',
//               }}
//             >
//               {file.url && (
//                 <img
//                   src={file.url}
//                   alt={file.filename}
//                   style={{
//                     width: '80px',
//                     height: '80px',
//                     objectFit: 'cover',
//                     borderRadius: '4px',
//                   }}
//                 />
//               )}
//               <div>
//                 <p><strong>Filename:</strong> {file.filename}</p>
//                 <p><strong>Type:</strong> {file.type}</p>
//                 <p><strong>Uploaded:</strong> {new Date(file.uploadedAt).toLocaleString()}</p>
//               </div>
//             </li>
//           ))}
//         </ul>
//       )}
//     </div>
//   );
// }





import { useState, useEffect } from 'react';
import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '' });

export default function FileUpload() {
  const [file, setFile] = useState(null);
  const [files, setFiles] = useState([]);
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const handleFileChange = (e) => setFile(e.target.files[0] || null);

  const fetchFiles = async () => {
    try {
      const res = await api.get('/api/files');
      setFiles(res.data);
    } catch (error) {
      console.error('Failed to fetch files:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      setUploading(true);
      const res = await api.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMessage(res.data.message);
      setFile(null);
      await fetchFiles();
    } catch (err) {
      setMessage('Upload failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this file?')) return;
    try {
      setDeletingId(id);
      await api.delete(`/api/files/${id}`);
      setMessage('File deleted successfully');
      await fetchFiles();
    } catch (err) {
      setMessage('Delete failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setDeletingId(null);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  return (
    <div>
      <h2>File Upload</h2>
      <form onSubmit={handleSubmit} style={{ marginBottom: '2rem' }}>
        <div style={{ marginBottom: '1rem' }}>
          <input type="file" onChange={handleFileChange} required />
        </div>
        <button type="submit" disabled={uploading} style={{ padding: '0.5rem 1rem', fontSize: '1rem' }}>
          {uploading ? 'Uploading…' : 'Upload'}
        </button>
      </form>

      {message && <p style={{ marginTop: '1rem', color: 'green' }}>{message}</p>}

      <h3>Uploaded Files</h3>
      {files.length === 0 ? (
        <p>No files uploaded yet.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {files.map((file) => (
            <li key={file.id} style={{ border: '1px solid #ddd', borderRadius: '8px', padding: '1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {file.url && (
                <img src={file.url} alt={file.filename} style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '4px' }} />
              )}
              <div style={{ flex: 1 }}>
                <p><strong>Filename:</strong> {file.filename}</p>
                <p><strong>Type:</strong> {file.type}</p>
                <p><strong>Uploaded:</strong> {new Date(file.uploadedAt).toLocaleString()}</p>
              </div>
              <button
                onClick={() => handleDelete(file.id)}
                disabled={deletingId === file.id}
                style={{ padding: '0.3rem 0.6rem', background: deletingId === file.id ? 'gray' : 'red', color: 'white', border: 'none', borderRadius: '4px' }}
              >
                {deletingId === file.id ? 'Deleting…' : 'Delete'}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}