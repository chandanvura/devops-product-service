const express = require('express');
const client  = require('prom-client');
const app     = express();
const PORT    = process.env.PORT || 3001;

// Prometheus metrics setup
const register = new client.Registry();
client.collectDefaultMetrics({ register });

// Custom counter — tracks total requests
const httpRequestCounter = new client.Counter({
  name: 'product_service_requests_total',
  help: 'Total number of requests to product service',
  labelNames: ['method', 'route', 'status'],
  registers: [register]
});

// Custom histogram — tracks response time
const httpRequestDuration = new client.Histogram({
  name: 'product_service_request_duration_seconds',
  help: 'Request duration in seconds',
  labelNames: ['method', 'route'],
  registers: [register]
});

const products = [
  { id: 1, name: 'Laptop',     price: 999,  stock: 50  },
  { id: 2, name: 'Phone',      price: 699,  stock: 100 },
  { id: 3, name: 'Tablet',     price: 499,  stock: 75  },
  { id: 4, name: 'Headphones', price: 199,  stock: 200 },
  { id: 5, name: 'Smartwatch', price: 299,  stock: 150 },
  { id: 6, name: 'Monitor',    price: 399,  stock: 60  },
];

// Middleware to track all requests
app.use((req, res, next) => {
  const end = httpRequestDuration.startTimer({ method: req.method, route: req.path });
  res.on('finish', () => {
    httpRequestCounter.inc({ method: req.method, route: req.path, status: res.statusCode });
    end();
  });
  next();
});

app.get('/products', (req, res) => {
  res.json({ service: 'product-service', count: products.length, data: products });
});

app.get('/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json({ service: 'product-service', data: product });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'product-service', timestamp: new Date().toISOString() });
});

// Prometheus metrics endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

app.listen(PORT, () => {
  console.log(`Product Service running on port ${PORT}`);
});