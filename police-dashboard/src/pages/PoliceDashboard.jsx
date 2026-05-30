import { useEffect, useState } from 'react';
import { useAuthStore } from '../stores/useAuthStore';
import { axiosInstance } from '../lib/axios';
import toast, { Toaster } from 'react-hot-toast';

const PoliceDashboard = () => {
  const { authUser, logout } = useAuthStore();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Only fetch if we have an authorized user
    if (authUser && (authUser.role === 'police' || authUser.role === 'admin')) {
      fetchComplaints();
    } else {
        setLoading(false);
    }
  }, [authUser]);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axiosInstance.get('/police/complaints');
      if (res.data && Array.isArray(res.data)) {
        setComplaints(res.data);
      } else {
        setComplaints([]);
        setError("Format Error: Server did not return a list of complaints.");
      }
    } catch (err) {
      console.error('Fetch Error:', err);
      setError(err.response?.data?.error || "Connection Error: Failed to reach security server.");
      toast.error('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    const remarks = window.prompt("Enter remarks for this update:");
    if (remarks === null) return;

    try {
      await axiosInstance.put(`/police/update/${id}`, {
        status: newStatus,
        remarks: remarks
      });
      toast.success('Status updated');
      fetchComplaints();
    } catch (err) {
      toast.error('Update failed');
    }
  };

  if (!authUser) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', backgroundColor: '#0f172a', color: 'white', minHeight: '100-vh' }}>
        <h1 style={{ color: '#3b82f6' }}>Police Authority - Login Required</h1>
        <p>Please log in using your official credentials.</p>
        <button onClick={() => window.location.href = '/login'} style={{ padding: '10px 20px', backgroundColor: '#3b82f6', border: 'none', borderRadius: '5px', color: 'white', cursor: 'pointer' }}>
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', backgroundColor: '#080b12', color: 'white', minHeight: '100vh', fontFamily: 'monospace' }}>
      <Toaster />
      <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #1f2937', paddingBottom: '10px', marginBottom: '20px' }}>
        <h2>POLICE CONTROL PANEL</h2>
        <div>
          <span>Welcome, Officer {authUser?.username}</span>
          <button onClick={logout} style={{ marginLeft: '20px', backgroundColor: '#ef4444', border: 'none', padding: '5px 10px', borderRadius: '4px', color: 'white' }}>Logout</button>
        </div>
      </div>

      {error ? (
        <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
          <p style={{ color: '#f87171' }}>⚠️ ATTENTION: {error}</p>
        </div>
      ) : null}

      {loading ? (
        <div style={{ textAlign: 'center', marginTop: '100px' }}>
             <p>LOADING SECURE DATABASE...</p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #374151', color: '#9ca3af', fontSize: '12px' }}>
                <th style={{ padding: '12px' }}>CASE_ID</th>
                <th style={{ padding: '12px' }}>DESCRIPTION</th>
                <th style={{ padding: '12px' }}>CLASSIFICATION</th>
                <th style={{ padding: '12px' }}>STATUS</th>
                <th style={{ padding: '12px' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {complaints.length > 0 ? complaints.map((c) => (
                <tr key={c._id || Math.random()} style={{ borderBottom: '1px solid #1f2937' }}>
                  <td style={{ padding: '12px', color: '#6b7280' }}>{String(c._id || '').substring(0, 8)}</td>
                  <td style={{ padding: '12px' }}>{c.description || c.complaint_text || "N/A"}</td>
                  <td style={{ padding: '12px' }}>{c.category || c.crime_type || "N/A"}</td>
                  <td style={{ padding: '12px' }}>
                    <span style={{ 
                        backgroundColor: c.status === 'resolved' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(234, 179, 8, 0.2)',
                        color: c.status === 'resolved' ? '#4ade80' : '#facc15',
                        padding: '2px 8px',
                        borderRadius: '10px',
                        fontSize: '11px'
                    }}>
                        {(c.status || 'PENDING').toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '12px' }}>
                    <button 
                        onClick={() => handleUpdateStatus(c._id, 'in progress')}
                        style={{ border: '1px solid #3b82f6', background: 'transparent', color: '#3b82f6', cursor: 'pointer', padding: '4px 8px', borderRadius: '4px', marginRight: '5px' }}>
                        Investigate
                    </button>
                    <button 
                        onClick={() => handleUpdateStatus(c._id, 'resolved')}
                        style={{ border: '1px solid #22c55e', background: 'transparent', color: '#22c55e', cursor: 'pointer', padding: '4px 8px', borderRadius: '4px' }}>
                        Resolve
                    </button>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="5" style={{ padding: '40px', textAlign: 'center' }}>NO COMPLAINTS FOUND</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default PoliceDashboard;
