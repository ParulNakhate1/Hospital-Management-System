const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'hospital_management_secret_key';
const BCRYPT_ROUNDS = 10;
const DATA_FILE = path.join(__dirname, 'data', 'store.json');

app.use(cors());
app.use(express.json());

// Ensure data directory and initial store exist
function initializeStore() {
  const dataDir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(DATA_FILE)) {
    const adminPasswordHash = bcrypt.hashSync('admin@369', BCRYPT_ROUNDS);
    const samplePatientHash = bcrypt.hashSync('patient123', BCRYPT_ROUNDS);

    const initialData = {
      users: [
        {
          id: 1,
          username: 'admin',
          name: 'Hospital Administrator',
          role: 'admin',
          passwordHash: adminPasswordHash
        },
        {
          id: 2,
          username: 'patient1',
          name: 'Rahul Sharma',
          role: 'patient',
          passwordHash: samplePatientHash
        }
      ],
      messages: [
        {
          id: 1,
          title: 'Wishing You a Speedy Recovery',
          content: 'Every day is a step toward better health. Our care team is dedicated to supporting you and your family.',
          createdAt: new Date().toISOString()
        },
        {
          id: 2,
          title: 'Stay Hydrated & Positive',
          content: 'A calm mind and regular hydration help your body heal faster. We are always here for you.',
          createdAt: new Date().toISOString()
        }
      ],
      notices: [
        {
          id: 1,
          title: 'OPD Timings Notice',
          content: 'General OPD is open Monday to Saturday from 9:00 AM to 5:00 PM. Emergency services remain open 24/7.',
          createdAt: new Date().toISOString()
        },
        {
          id: 2,
          title: 'Emergency Reception Fee',
          content: 'Emergency patients do not need to log in. Please pay the emergency registration fee directly at the Reception Desk for immediate treatment.',
          createdAt: new Date().toISOString()
        }
      ],
      bills: [
        {
          id: 101,
          patientUsername: 'patient1',
          patientName: 'Rahul Sharma',
          description: 'General Consultation & Blood Test',
          amount: 1200,
          status: 'unpaid',
          createdAt: new Date().toISOString(),
          paidAt: null
        }
      ],
      emergencies: []
    };

    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2), 'utf8');
  }
}

function readData() {
  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(raw);
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// Middleware to verify JWT token
function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access denied. Please log in.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired session. Please log in again.' });
  }
}

// Middleware to verify admin role
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required.' });
  }
  next();
}

// Public: Get positive messages and notices for home page
app.get('/api/home', (req, res) => {
  const data = readData();
  res.json({
    messages: data.messages,
    notices: data.notices
  });
});

// Auth: Patient Registration (bcrypt 10 rounds, no profile photo)
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, name, password } = req.body;
    if (!username || !name || !password) {
      return res.status(400).json({ error: 'Username, full name, and password are required.' });
    }

    const cleanUsername = username.trim().toLowerCase();
    if (cleanUsername === 'admin') {
      return res.status(400).json({ error: 'This username is reserved.' });
    }

    const data = readData();
    const existing = data.users.find((u) => u.username === cleanUsername);
    if (existing) {
      return res.status(409).json({ error: 'Username already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const newUser = {
      id: Date.now(),
      username: cleanUsername,
      name: name.trim(),
      role: 'patient',
      passwordHash
    };

    data.users.push(newUser);
    writeData(data);

    const token = jwt.sign(
      { id: newUser.id, username: newUser.username, name: newUser.name, role: newUser.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      token,
      user: { username: newUser.username, name: newUser.name, role: newUser.role }
    });
  } catch (err) {
    res.status(500).json({ error: 'Registration failed.' });
  }
});

// Auth: Login for both Patient and Admin
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required.' });
    }

    const cleanUsername = username.trim().toLowerCase();
    const data = readData();
    const user = data.users.find((u) => u.username === cleanUsername);

    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid username or password.' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, name: user.name, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: { username: user.username, name: user.name, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ error: 'Login failed.' });
  }
});

// Public: Emergency registration (no login/logout, fee paid at reception for faster treatment)
app.post('/api/emergency', (req, res) => {
  const { patientName, phone, emergencyType, symptoms } = req.body;
  if (!patientName || !phone || !emergencyType) {
    return res.status(400).json({ error: 'Patient name, contact phone, and emergency type are required.' });
  }

  const data = readData();
  const tokenNumber = 'EMG-' + (1000 + data.emergencies.length + 1);
  const emergencyRecord = {
    id: Date.now(),
    tokenNumber,
    patientName: patientName.trim(),
    phone: phone.trim(),
    emergencyType: emergencyType.trim(),
    symptoms: (symptoms || '').trim(),
    receptionFee: 500,
    feeStatus: 'Pending at Reception',
    createdAt: new Date().toISOString()
  };

  data.emergencies.unshift(emergencyRecord);
  writeData(data);

  res.status(201).json({
    message: 'Emergency priority token generated. Please pay the fee at the Reception Desk for faster treatment.',
    emergency: emergencyRecord
  });
});

// Patient: Get own bills
app.get('/api/bills/my', authenticateToken, (req, res) => {
  const data = readData();
  const myBills = data.bills.filter((b) => b.patientUsername === req.user.username);
  res.json({ bills: myBills });
});

// Patient: Pay a bill
app.post('/api/bills/:id/pay', authenticateToken, (req, res) => {
  const billId = Number(req.params.id);
  const data = readData();
  const bill = data.bills.find((b) => b.id === billId && b.patientUsername === req.user.username);

  if (!bill) {
    return res.status(404).json({ error: 'Bill not found.' });
  }

  if (bill.status === 'paid') {
    return res.status(400).json({ error: 'This bill is already paid.' });
  }

  bill.status = 'paid';
  bill.paidAt = new Date().toISOString();
  writeData(data);

  res.json({ message: 'Bill paid successfully.', bill });
});

// Admin: Add positive message
app.post('/api/admin/messages', authenticateToken, requireAdmin, (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: 'Title and message content are required.' });
  }

  const data = readData();
  const newMessage = {
    id: Date.now(),
    title: title.trim(),
    content: content.trim(),
    createdAt: new Date().toISOString()
  };

  data.messages.unshift(newMessage);
  writeData(data);
  res.status(201).json({ message: newMessage });
});

// Admin: Delete positive message
app.delete('/api/admin/messages/:id', authenticateToken, requireAdmin, (req, res) => {
  const msgId = Number(req.params.id);
  const data = readData();
  data.messages = data.messages.filter((m) => m.id !== msgId);
  writeData(data);
  res.json({ success: true });
});

// Admin: Add notice
app.post('/api/admin/notices', authenticateToken, requireAdmin, (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: 'Title and notice content are required.' });
  }

  const data = readData();
  const newNotice = {
    id: Date.now(),
    title: title.trim(),
    content: content.trim(),
    createdAt: new Date().toISOString()
  };

  data.notices.unshift(newNotice);
  writeData(data);
  res.status(201).json({ notice: newNotice });
});

// Admin: Delete notice
app.delete('/api/admin/notices/:id', authenticateToken, requireAdmin, (req, res) => {
  const noticeId = Number(req.params.id);
  const data = readData();
  data.notices = data.notices.filter((n) => n.id !== noticeId);
  writeData(data);
  res.json({ success: true });
});

// Admin: Overview of patients, bills, and emergency requests
app.get('/api/admin/overview', authenticateToken, requireAdmin, (req, res) => {
  const data = readData();
  const patients = data.users
    .filter((u) => u.role === 'patient')
    .map((u) => ({ id: u.id, username: u.username, name: u.name }));

  res.json({
    patients,
    bills: data.bills,
    emergencies: data.emergencies
  });
});

// Admin: Create a bill for a patient
app.post('/api/admin/bills', authenticateToken, requireAdmin, (req, res) => {
  const { patientUsername, description, amount } = req.body;
  if (!patientUsername || !description || !amount || Number(amount) <= 0) {
    return res.status(400).json({ error: 'Valid patient, description, and positive amount are required.' });
  }

  const data = readData();
  const patient = data.users.find((u) => u.username === patientUsername && u.role === 'patient');
  if (!patient) {
    return res.status(404).json({ error: 'Patient not found.' });
  }

  const newBill = {
    id: Date.now(),
    patientUsername: patient.username,
    patientName: patient.name,
    description: description.trim(),
    amount: Number(amount),
    status: 'unpaid',
    createdAt: new Date().toISOString(),
    paidAt: null
  };

  data.bills.unshift(newBill);
  writeData(data);
  res.status(201).json({ bill: newBill });
});

// Admin: Mark emergency reception fee as paid
app.patch('/api/admin/emergencies/:id/pay', authenticateToken, requireAdmin, (req, res) => {
  const emergencyId = Number(req.params.id);
  const data = readData();
  const emergency = data.emergencies.find((e) => e.id === emergencyId);

  if (!emergency) {
    return res.status(404).json({ error: 'Emergency record not found.' });
  }

  emergency.feeStatus = 'Paid at Reception';
  writeData(data);
  res.json({ emergency });
});

initializeStore();

app.listen(PORT, () => {
  console.log(`Hospital Management Server running on http://localhost:${PORT}`);
});
