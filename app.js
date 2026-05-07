const express = require('express');
const app = express();
const PORT = process.env.PORT || 3001;

// Sample product data
const products = [
  { id: 1, name: 'Laptop',    price: 999,  stock: 50  },
  { id: 2, name: 'Phone',     price: 699,  stock: 100 },
  { id: 3, name: 'Tablet',    price: 499,  stock: 75  },
  { id: 4, name: 'Headphones',price: 199,  stock: 200 },
  { id: 5, name: 'Smartwatch', price: 299, stock: 150 },
  { id: 6, name: 'Monitor', price: 399, stock: 60 },
];

// Get all products
app.get('/products', (req, res) => {
  res.json({ 
    service: 'product-service',
    count: products.length,
    data: products 
  });
});

// Get single product by ID
app.get('/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json({ service: 'product-service', data: product });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    service: 'product-service',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`Product Service running on port ${PORT}`);
});