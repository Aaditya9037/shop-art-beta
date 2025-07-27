
const { query } = require('./db');

async function createOrder(order) {
  const { name, phone, email, address, additionalPhone, cart, totalPrice, createdAt } = order;
  const result = await query(
    'INSERT INTO orders (name, phone, email, address, additional_phone, cart, total_price, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
    [name, phone, email, address, additionalPhone, JSON.stringify(cart), totalPrice, createdAt]
  );
  return result.rows[0];
}

async function getOrders() {
  const result = await query('SELECT * FROM orders');
  return result.rows;
}

async function updateOrder(id, updates) {
  const { delivered, rejected } = updates;
  const result = await query(
    'UPDATE orders SET delivered = $1, rejected = $2 WHERE id = $3 RETURNING *',
    [delivered, rejected, id]
  );
  return result.rows[0];
}

module.exports = {
  createOrder,
  getOrders,
  updateOrder,
};
