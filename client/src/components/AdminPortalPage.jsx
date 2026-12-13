import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api';

function AdminPortalPage({ user, onAuthSuccess, onLogout }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Home page content
  const [messages, setMessages] = useState([]);
  const [notices, setNotices] = useState([]);
  const [msgTitle, setMsgTitle] = useState('');
  const [msgContent, setMsgContent] = useState('');
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeContent, setNoticeContent] = useState('');

  // Overview data
  const [patients, setPatients] = useState([]);
  const [bills, setBills] = useState([]);
  const [emergencies, setEmergencies] = useState([]);

  // Create bill form
  const [billPatient, setBillPatient] = useState('');
  const [billDesc, setBillDesc] = useState('');
  const [billAmount, setBillAmount] = useState('');

  async function loadAdminData() {
    try {
      const [homeData, overviewData] = await Promise.all([
        apiRequest('/home'),
        apiRequest('/admin/overview')
      ]);
      setMessages(homeData.messages || []);
      setNotices(homeData.notices || []);
      setPatients(overviewData.patients || []);
      setBills(overviewData.bills || []);
      setEmergencies(overviewData.emergencies || []);
      if (overviewData.patients.length > 0 && !billPatient) {
        setBillPatient(overviewData.patients[0].username);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (user && user.role === 'admin') {
      loadAdminData();
    }
  }, [user]);

  async function handleAdminLogin(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });
      if (data.user.role !== 'admin') {
        setError('Only administrators can access the Admin Portal.');
        return;
      }
      onAuthSuccess(data.token, data.user);
      setUsername('');
      setPassword('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddMessage(e) {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    try {
      await apiRequest('/admin/messages', {
        method: 'POST',
        body: JSON.stringify({ title: msgTitle, content: msgContent })
      });
      setMsgTitle('');
      setMsgContent('');
      setStatusMsg('Positive message added to Home page.');
      loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteMessage(id) {
    try {
      await apiRequest(`/admin/messages/${id}`, { method: 'DELETE' });
      loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddNotice(e) {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    try {
      await apiRequest('/admin/notices', {
        method: 'POST',
        body: JSON.stringify({ title: noticeTitle, content: noticeContent })
      });
      setNoticeTitle('');
      setNoticeContent('');
      setStatusMsg('Notice added to Home page.');
      loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteNotice(id) {
    try {
      await apiRequest(`/admin/notices/${id}`, { method: 'DELETE' });
      loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreateBill(e) {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    try {
      await apiRequest('/admin/bills', {
        method: 'POST',
        body: JSON.stringify({
          patientUsername: billPatient,
          description: billDesc,
          amount: Number(billAmount)
        })
      });
      setBillDesc('');
      setBillAmount('');
      setStatusMsg('Bill created for patient.');
      loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleMarkEmergencyPaid(id) {
    try {
      await apiRequest(`/admin/emergencies/${id}/pay`, { method: 'PATCH' });
      setStatusMsg('Emergency reception fee marked as Paid.');
      loadAdminData();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="card">
        <div className="card-header">
          <h2>Admin Portal Login</h2>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleAdminLogin}>
          <div className="form-group">
            <label htmlFor="a-username">Admin Username</label>
            <input
              id="a-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter admin username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="a-password">Admin Password</label>
            <input
              id="a-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              required
            />
          </div>

          <button className="btn btn-primary" type="submit">
            Login to Admin Portal
          </button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <div className="card">
        <div className="card-header">
          <h2>Admin Portal Dashboard</h2>
          <button className="btn btn-danger" onClick={onLogout}>
            Logout
          </button>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        {statusMsg && <div className="alert alert-success">{statusMsg}</div>}
      </div>

      {/* Home Page Positive Messages & Notices Management */}
      <div className="two-col-grid">
        <section className="card">
          <div className="card-header">
            <h3>Add Positive Message (Home Page)</h3>
          </div>
          <form onSubmit={handleAddMessage}>
            <div className="form-group">
              <label>Message Title</label>
              <input
                type="text"
                value={msgTitle}
                onChange={(e) => setMsgTitle(e.target.value)}
                placeholder="e.g. Stay Strong & Healthy"
                required
              />
            </div>
            <div className="form-group">
              <label>Positive Message</label>
              <textarea
                rows="3"
                value={msgContent}
                onChange={(e) => setMsgContent(e.target.value)}
                placeholder="Write an encouraging message..."
                required
              />
            </div>
            <button className="btn btn-primary" type="submit">
              Post Positive Message
            </button>
          </form>

          <div style={{ marginTop: '16px' }}>
            {messages.map((m) => (
              <div key={m.id} className="item-box">
                <strong>{m.title}</strong>
                <p>{m.content}</p>
                <button
                  className="btn btn-danger"
                  style={{ marginTop: '8px' }}
                  onClick={() => handleDeleteMessage(m.id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <h3>Add Hospital Notice (Home Page)</h3>
          </div>
          <form onSubmit={handleAddNotice}>
            <div className="form-group">
              <label>Notice Title</label>
              <input
                type="text"
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                placeholder="e.g. Vaccination Drive"
                required
              />
            </div>
            <div className="form-group">
              <label>Notice Details</label>
              <textarea
                rows="3"
                value={noticeContent}
                onChange={(e) => setNoticeContent(e.target.value)}
                placeholder="Write hospital notice details..."
                required
              />
            </div>
            <button className="btn btn-primary" type="submit">
              Post Notice
            </button>
          </form>

          <div style={{ marginTop: '16px' }}>
            {notices.map((n) => (
              <div key={n.id} className="item-box notice-box">
                <strong>{n.title}</strong>
                <p>{n.content}</p>
                <button
                  className="btn btn-danger"
                  style={{ marginTop: '8px' }}
                  onClick={() => handleDeleteNotice(n.id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Patient Bills Management */}
      <section className="card" style={{ marginTop: '20px' }}>
        <div className="card-header">
          <h3>Create Patient Bill</h3>
        </div>
        <form onSubmit={handleCreateBill} className="two-col-grid">
          <div className="form-group">
            <label>Select Patient</label>
            <select value={billPatient} onChange={(e) => setBillPatient(e.target.value)} required>
              {patients.map((p) => (
                <option key={p.id} value={p.username}>
                  {p.name} ({p.username})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Bill Description</label>
            <input
              type="text"
              value={billDesc}
              onChange={(e) => setBillDesc(e.target.value)}
              placeholder="e.g. X-Ray & Consultation"
              required
            />
          </div>
          <div className="form-group">
            <label>Amount (Rs.)</label>
            <input
              type="number"
              min="1"
              value={billAmount}
              onChange={(e) => setBillAmount(e.target.value)}
              placeholder="e.g. 1500"
              required
            />
          </div>
          <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button className="btn btn-primary" type="submit">
              Add Bill
            </button>
          </div>
        </form>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Bill ID</th>
                <th>Patient</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bills.map((b) => (
                <tr key={b.id}>
                  <td>#{b.id}</td>
                  <td>{b.patientName}</td>
                  <td>{b.description}</td>
                  <td>Rs. {b.amount}</td>
                  <td>
                    <span className={`badge ${b.status === 'paid' ? 'badge-paid' : 'badge-unpaid'}`}>
                      {b.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Emergency Reception Queue */}
      <section className="card">
        <div className="card-header">
          <h3>Emergency Requests (Reception Fee Status)</h3>
        </div>
        {emergencies.length === 0 ? (
          <p>No emergency requests recorded yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Patient</th>
                  <th>Phone</th>
                  <th>Emergency Type</th>
                  <th>Fee Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {emergencies.map((emg) => (
                  <tr key={emg.id}>
                    <td>
                      <strong>{emg.tokenNumber}</strong>
                    </td>
                    <td>{emg.patientName}</td>
                    <td>{emg.phone}</td>
                    <td>{emg.emergencyType}</td>
                    <td>
                      <span
                        className={`badge ${
                          emg.feeStatus === 'Paid at Reception' ? 'badge-paid' : 'badge-unpaid'
                        }`}
                      >
                        {emg.feeStatus}
                      </span>
                    </td>
                    <td>
                      {emg.feeStatus !== 'Paid at Reception' ? (
                        <button
                          className="btn btn-success"
                          onClick={() => handleMarkEmergencyPaid(emg.id)}
                        >
                          Mark Paid at Reception
                        </button>
                      ) : (
                        <span>Cleared</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminPortalPage;
