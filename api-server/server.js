const express = require('express');
const cors = require('cors');
const fs = require('fs'); // Import file system module
const path = require('path'); // Import path module
const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Read dummy data from data.json
const allProductsPath = path.join(__dirname, 'data.json');
let allProducts = [];

try {
  const data = fs.readFileSync(allProductsPath, 'utf8');
  allProducts = JSON.parse(data);
  console.log('Dummy data loaded from data.json');
} catch (err) {
  console.error('Error reading data.json:', err);
  // Fallback to generating dummy data if file read fails
  const generateDummyProducts = () => {
    const products = [];
    const today = new Date();
    for (let i = 0; i < 100; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() - Math.floor(Math.random() * 365)); // Random date within last year
      products.push({
        id: i + 1,
        date: date.toISOString().split('T')[0],
        productsSold: Math.floor(Math.random() * 100) + 1, // 1 to 100 products
        totalRevenue: (Math.random() * 1000 + 50).toFixed(2), // $50 to $1050
      });
    }
    return products.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()); // Sort by date descending
  };
  allProducts = generateDummyProducts();
}

app.get('/api/sales-data', (req, res) => {
  const range = req.query.range || '1 Year';
  let startDate = new Date();
  const now = new Date();

  switch (range) {
    case '1 Day':
      startDate.setDate(now.getDate() - 1);
      break;
    case '1 Week':
      startDate.setDate(now.getDate() - 7);
      break;
    case '1 Month':
      startDate.setMonth(now.getMonth() - 1);
      break;
    case '1 Year':
      startDate.setFullYear(now.getFullYear() - 1);
      break;
    default:
      break;
  }

  const filteredData = allProducts.filter(product => new Date(product.date) >= startDate);
  res.json(filteredData);
});

app.listen(PORT, () => {
  console.log(`API server listening on port ${PORT}`);
});
