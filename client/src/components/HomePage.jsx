import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api';

function HomePage({ setActivePage }) {
  const [messages, setMessages] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadHomeData() {
      try {
        const data = await apiRequest('/home');
        setMessages(data.messages || []);
        setNotices(data.notices || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadHomeData();
  }, []);

  return (
    <div>
      <section className="hero-box">
        <h1>Welcome to CarePlus Hospital</h1>
        <p>
          Compassionate care, transparent bill payments, and rapid 24/7 emergency support.
          Emergency patients do not need to log in — pay the emergency fee at reception for faster treatment.
        </p>
        <div className="hero-actions">
          <button className="btn btn-white" onClick={() => setActivePage('patient')}>
            Patient Login (Bill Payments)
          </button>
          <button className="btn btn-emergency" onClick={() => setActivePage('emergency')}>
            Emergency Care (No Login)
          </button>
        </div>
      </section>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <div className="card">Loading hospital updates...</div>}

      {!loading && (
        <div className="two-col-grid">
          {/* Section 1: Positive Messages */}
          <section className="card">
            <div className="card-header">
              <h2>Positive Messages</h2>
            </div>
            {messages.length === 0 ? (
              <p>No positive messages posted yet.</p>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className="item-box">
                  <h3>{msg.title}</h3>
                  <p>{msg.content}</p>
                  <div className="item-meta">
                    Posted on {new Date(msg.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))
            )}
          </section>

          {/* Section 2: Hospital Notices */}
          <section className="card">
            <div className="card-header">
              <h2>Hospital Notices</h2>
            </div>
            {notices.length === 0 ? (
              <p>No notices posted yet.</p>
            ) : (
              notices.map((notice) => (
                <div key={notice.id} className="item-box notice-box">
                  <h3>{notice.title}</h3>
                  <p>{notice.content}</p>
                  <div className="item-meta">
                    Notice Date: {new Date(notice.createdAt).toLocaleDateString()}
                  </div>
                </div>
              ))
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default HomePage;
