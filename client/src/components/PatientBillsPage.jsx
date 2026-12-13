import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api';

function PatientBillsPage({ user, onAuthSuccess, onLogout }) {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [bills, setBills] = useState([]);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  async function fetchMyBills() {
    try {
      const data = await apiRequest('/bills/my');
      setBills(data.bills || []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    if (user && user.role === 'patient') {
      fetchMyBills();
    }
  }, [user]);

  async function handleAuthSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    try {
      const endpoint = isRegisterMode ? '/auth/register' : '/auth/login';
      const payload = isRegisterMode ? { username, name, password } : { username, password };
      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      if (data.user.role !== 'patient') {
        setError('Please use the Admin Portal to log in as administrator.');
        return;
      }

      onAuthSuccess(data.token, data.user);
      setUsername('');
      setName('');
      setPassword('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handlePayBill(billId) {
    setError('');
    setSuccessMsg('');
    try {
      const data = await apiRequest(`/bills/${billId}/pay`, { method: 'POST' });
      setSuccessMsg(data.message);
      fetchMyBills();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!user || user.role !== 'patient') {
    return (
      <div className="card">
        <div className="card-header">
          <h2>{isRegisterMode ? 'Patient Registration' : 'Patient Login (For Bill Payments)'}</h2>
        </div>

        <div className="alert alert-info">
          Log in to view and pay your hospital bills. (Demo patient: <strong>patient1</strong> /{' '}
          <strong>patient123</strong>)
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleAuthSubmit}>
          {isRegisterMode && (
            <div className="form-group">
              <label htmlFor="p-name">Full Name</label>
              <input
                id="p-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="p-username">Username</label>
            <input
              id="p-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="p-password">Password</label>
            <input
              id="p-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" type="submit">
              {isRegisterMode ? 'Create Patient Account' : 'Login'}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setIsRegisterMode(!isRegisterMode);
                setError('');
              }}
            >
              {isRegisterMode ? 'Already have an account? Login' : 'New Patient? Register'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <h2>Patient Bill Payments — Welcome, {user.name}</h2>
        <button className="btn btn-danger" onClick={onLogout}>
          Logout
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      {bills.length === 0 ? (
        <p>You have no hospital bills at this time.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Bill ID</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {bills.map((bill) => (
                <tr key={bill.id}>
                  <td>#{bill.id}</td>
                  <td>{bill.description}</td>
                  <td>Rs. {bill.amount}</td>
                  <td>
                    <span className={`badge ${bill.status === 'paid' ? 'badge-paid' : 'badge-unpaid'}`}>
                      {bill.status.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    {bill.status === 'unpaid' ? (
                      <button className="btn btn-success" onClick={() => handlePayBill(bill.id)}>
                        Pay Now
                      </button>
                    ) : (
                      <span>Paid on {new Date(bill.paidAt).toLocaleDateString()}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default PatientBillsPage;
