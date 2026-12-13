import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api';

function EmergencyPage() {
  const [patientName, setPatientName] = useState('');
  const [phone, setPhone] = useState('');
  const [emergencyType, setEmergencyType] = useState('Cardiac / Chest Pain');
  const [symptoms, setSymptoms] = useState('');
  const [createdEmergency, setCreatedEmergency] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const data = await apiRequest('/emergency', {
        method: 'POST',
        body: JSON.stringify({ patientName, phone, emergencyType, symptoms })
      });
      setCreatedEmergency(data.emergency);
      setPatientName('');
      setPhone('');
      setSymptoms('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="card">
      <div className="card-header">
        <h2>Emergency Priority Registration (No Login Required)</h2>
      </div>

      <div className="alert alert-info">
        <strong>Faster Treatment Policy:</strong> No login or account is required for emergency care.
        Submit your details below to receive a Priority Token, and please pay the emergency fee (Rs. 500)
        at the <strong>Reception Desk</strong> for immediate treatment.
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {createdEmergency && (
        <div className="alert alert-success">
          <h3>Priority Token Generated: {createdEmergency.tokenNumber}</h3>
          <p>
            Patient: <strong>{createdEmergency.patientName}</strong> | Emergency:{' '}
            <strong>{createdEmergency.emergencyType}</strong>
          </p>
          <p>
            Reception Fee: <strong>Rs. {createdEmergency.receptionFee}</strong> (
            {createdEmergency.feeStatus})
          </p>
          <p>Please proceed directly to the Reception Desk with this token number.</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="emg-name">Patient Full Name</label>
          <input
            id="emg-name"
            type="text"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            placeholder="Enter patient name"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="emg-phone">Contact Phone Number</label>
          <input
            id="emg-phone"
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter phone number"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="emg-type">Emergency Type</label>
          <select
            id="emg-type"
            value={emergencyType}
            onChange={(e) => setEmergencyType(e.target.value)}
          >
            <option value="Cardiac / Chest Pain">Cardiac / Chest Pain</option>
            <option value="Accident / Trauma">Accident / Trauma</option>
            <option value="Breathing Difficulty">Breathing Difficulty</option>
            <option value="High Fever / Seizure">High Fever / Seizure</option>
            <option value="Other Critical Emergency">Other Critical Emergency</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="emg-symptoms">Brief Symptoms (Optional)</label>
          <textarea
            id="emg-symptoms"
            rows="3"
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="Describe urgent symptoms..."
          />
        </div>

        <button className="btn btn-emergency" type="submit" disabled={submitting}>
          {submitting ? 'Generating Token...' : 'Get Emergency Priority Token'}
        </button>
      </form>
    </div>
  );
}

export default EmergencyPage;
