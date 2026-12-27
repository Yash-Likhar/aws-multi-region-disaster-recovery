
import pool from '../config/database.js';
import { GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import s3 from '../config/s3.js';

// Generate temporary URLs for private S3 images
const getProductImageUrl = async (imageKey) => {
  if (!imageKey) return null;

  // Preserve existing external image URLs
  if (
    imageKey.startsWith('http://') ||
    imageKey.startsWith('https://')
  ) {
    return imageKey;
  }

  const command = new GetObjectCommand({
    Bucket: process.env.S3_BUCKET_NAME,
    Key: imageKey,
  });

  return getSignedUrl(s3, command, {
    expiresIn: 900,
  });
};

// Place a new order
export const placeOrder = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const userId = req.user.id;

    // Get user's cart and lock product rows
    const [cartItems] = await connection.query(
      `SELECT
         ci.product_id,
         ci.quantity,
         p.name,
         p.price,
         p.image_url,
         p.stock,
         COALESCE(pending.quantity, 0) AS pending_quantity
       FROM carts c
       JOIN cart_items ci ON ci.cart_id = c.id
       JOIN products p ON p.id = ci.product_id
       LEFT JOIN (
         SELECT oi.product_id, SUM(oi.quantity) AS quantity
         FROM order_items oi
         JOIN orders o ON o.id = oi.order_id
         WHERE o.status = 'pending'
         GROUP BY oi.product_id
       ) pending ON pending.product_id = p.id
       WHERE c.user_id = ?
       FOR UPDATE`,
      [userId]
    );

    if (cartItems.length === 0) {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: 'Your cart is empty.',
      });
    }

    // Check stock availability
    for (const item of cartItems) {
      const availableStock = item.stock - Number(item.pending_quantity);
      if (item.quantity > availableStock) {
        await connection.rollback();

        return res.status(400).json({
          success: false,
          message: `Insufficient available stock for ${item.name}.`,
        });
      }
    }

    // Calculate order total
    const [totalResult] = await connection.query(
      `SELECT SUM(ci.quantity * p.price) AS total
       FROM carts c
       JOIN cart_items ci ON ci.cart_id = c.id
       JOIN products p ON ci.product_id = p.id
       WHERE c.user_id = ?`,
      [userId]
    );

    const totalAmount = totalResult[0].total;

    // Create order
    const [orderResult] = await connection.query(
      `INSERT INTO orders (user_id, total_amount, status)
       VALUES (?, ?, 'pending')`,
      [userId, totalAmount]
    );

    const orderId = orderResult.insertId;

    // Save order items. Inventory is deducted when the order is confirmed.
    for (const item of cartItems) {
      await connection.query(
        `INSERT INTO order_items
         (order_id, product_id, product_name, image_url, quantity, price)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.product_id,
          item.name,
          item.image_url,
          item.quantity,
          item.price,
        ]
      );
    }

    // Clear user's cart
    await connection.query(
      `DELETE ci
       FROM cart_items ci
       JOIN carts c ON c.id = ci.cart_id
       WHERE c.user_id = ?`,
      [userId]
    );

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      orderId,
      totalAmount,
    });

  } catch (error) {
    await connection.rollback();

    console.error('Place order error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to place order.',
    });

  } finally {
    connection.release();
  }
};


// Get logged-in user's detailed order history
export const getMyOrders = async (req, res) => {
  try {
    // Get user's orders
    const [orders] = await pool.query(
      `SELECT id, total_amount, status, created_at
       FROM orders
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    if (orders.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        orders: [],
      });
    }

    // Get IDs of all orders
    const orderIds = orders.map((order) => order.id);
    const placeholders = orderIds.map(() => '?').join(',');

    // Get product details for all orders
    const [items] = await pool.query(
      `SELECT
         oi.order_id,
         oi.product_id,
         COALESCE(oi.product_name, p.name) AS product_name,
         COALESCE(oi.image_url, p.image_url) AS image_url,
         oi.price,
         oi.quantity,
         (oi.price * oi.quantity) AS subtotal
       FROM order_items oi
       LEFT JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id IN (${placeholders})`,
      orderIds
    );

    // Generate presigned URLs for order item images
    const itemsWithImages = await Promise.all(
      items.map(async (item) => ({
        ...item,
        image_url: await getProductImageUrl(item.image_url),
      }))
    );

    // Attach items to their respective orders
    const detailedOrders = orders.map((order) => ({
      ...order,
      items: itemsWithImages.filter(
        (item) => item.order_id === order.id
      ),
    }));

    return res.status(200).json({
      success: true,
      count: detailedOrders.length,
      orders: detailedOrders,
    });

  } catch (error) {
    console.error('Get orders error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve orders.',
    });
  }
};
