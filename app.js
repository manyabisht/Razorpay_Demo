const express = require('express');
const bodyParser = require('body-parser');
const crypto = require('crypto'); 

const app = express();
app.use(bodyParser.json());
app.use(express.static('public')); 

let isAuthenticated = false; 
let mockOrders = {}; 
let mockPayments = {}; 
let webhookLogs = []; 


app.post('/authenticate', (req, res) => {
 
  isAuthenticated = true;
  res.json({ message: 'Mock authentication successful (no real API keys required)' });
});


app.post('/create-order', (req, res) => {
  if (!isAuthenticated) return res.status(400).json({ error: 'Not authenticated' });
  
  const orderId = 'order_' + Date.now();
  const order = {
    id: orderId,
    amount: 50000, 
    currency: 'INR',
    receipt: 'order_rcptid_11',
    status: 'created',
  };
  mockOrders[orderId] = order;
  res.json(order);
});


app.get('/fetch-payment/:payment_id', (req, res) => {
  if (!isAuthenticated) return res.status(400).json({ error: 'Not authenticated' });
  const paymentId = req.params.payment_id;
 
  if (!mockPayments[paymentId]) {
    mockPayments[paymentId] = {
      id: paymentId,
      amount: 50000,
      currency: 'INR',
      status: 'authorized',
      order_id: 'order_' + Date.now(),
    };
  }
  res.json(mockPayments[paymentId]);
});


app.post('/capture-payment/:payment_id', (req, res) => {
  if (!isAuthenticated) return res.status(400).json({ error: 'Not authenticated' });
  const paymentId = req.params.payment_id;
  if (!mockPayments[paymentId]) {
    return res.status(404).json({ error: 'Payment not found' });
  }

  mockPayments[paymentId].status = 'captured';
  
  const event = {
    event: 'payment.captured',
    payment_entity: mockPayments[paymentId],
  };
  webhookLogs.push(event); 
  res.json(mockPayments[paymentId]);
});


app.post('/webhook', (req, res) => {
  
  const event = req.body;
  webhookLogs.push(event); 
  console.log('Mock webhook received:', event); 
  res.status(200).send('OK');
});


app.get('/webhook-logs', (req, res) => {
  res.json(webhookLogs);
});

app.listen(3000, () => {
  console.log('Mock Razorpay demo server running on http://localhost:3000');
});