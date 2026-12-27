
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

// Add product to cart
export const addToCart = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const userId = req.user.id;
    const { productId, quantity = 1 } = req.body;

    if (
      !Number.isInteger(Number(productId)) ||
      Number(productId) <= 0 ||
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Valid product ID and quantity are required.',
      });
    }

    await connection.beginTransaction();

    const [products] = await connection.execute(
      'SELECT id, stock FROM products WHERE id = ? FOR UPDATE',
      [productId]
    );

    if (products.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    const [carts] = await connection.execute(
      'SELECT id FROM carts WHERE user_id = ?',
      [userId]
    );

    let cartId;

    if (carts.length === 0) {
      const [cart] = await connection.execute(
        'INSERT INTO carts (user_id) VALUES (?)',
        [userId]
      );
      cartId = cart.insertId;
    } else {
      cartId = carts[0].id;
    }

    const [items] = await connection.execute(
      'SELECT quantity FROM cart_items WHERE cart_id = ? AND product_id = ?',
      [cartId, productId]
    );

    const newQuantity =
      (items[0]?.quantity || 0) + Number(quantity);

    if (newQuantity > products[0].stock) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Insufficient stock available.',
      });
    }

    await connection.execute(
      `INSERT INTO cart_items (cart_id, product_id, quantity)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = VALUES(quantity)`,
      [cartId, productId, newQuantity]
    );

    await connection.commit();

    return res.status(200).json({
      success: true,
      message: 'Product added to cart.',
    });
  } catch (error) {
    await connection.rollback();
    console.error('Add to cart error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to add product to cart.',
    });
  } finally {
    connection.release();
  }
};

// View cart
export const getCart = async (req, res) => {
  try {
    const [items] = await pool.execute(
      `SELECT ci.product_id, p.name, p.category, p.price,
              p.image_url, ci.quantity,
              (p.price * ci.quantity) AS subtotal
       FROM carts c
       JOIN cart_items ci ON c.id = ci.cart_id
       JOIN products p ON ci.product_id = p.id
       WHERE c.user_id = ?`,
      [req.user.id]
    );

    // Generate presigned URLs for cart product images
    const itemsWithImages = await Promise.all(
      items.map(async (item) => ({
        ...item,
        image_url: await getProductImageUrl(item.image_url),
      }))
    );

    const total = itemsWithImages.reduce(
      (sum, item) => sum + Number(item.subtotal),
      0
    );

    return res.status(200).json({
      success: true,
      items: itemsWithImages,
      total,
    });
  } catch (error) {
    console.error('Get cart error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve cart.',
    });
  }
};

// Update cart item quantity
export const updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (
      !Number.isInteger(Number(productId)) ||
      Number(productId) <= 0 ||
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Valid product ID and quantity are required.',
      });
    }

    const [result] = await pool.execute(
      `UPDATE cart_items ci
       JOIN carts c ON ci.cart_id = c.id
       JOIN products p ON ci.product_id = p.id
       SET ci.quantity = ?
       WHERE c.user_id = ? AND ci.product_id = ?
       AND p.stock >= ?`,
      [quantity, req.user.id, productId, quantity]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found or insufficient stock.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Cart quantity updated.',
    });
  } catch (error) {
    console.error('Update cart error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to update cart.',
    });
  }
};

// Remove cart item
export const removeCartItem = async (req, res) => {
  try {
    const { productId } = req.params;

    const [result] = await pool.execute(
      `DELETE ci FROM cart_items ci
       JOIN carts c ON ci.cart_id = c.id
       WHERE c.user_id = ? AND ci.product_id = ?`,
      [req.user.id, productId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Product removed from cart.',
    });
  } catch (error) {
    console.error('Remove cart error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to remove cart item.',
    });
  }
};

// Clear cart
export const clearCart = async (req, res) => {
  try {
    await pool.execute(
      `DELETE ci FROM cart_items ci
       JOIN carts c ON ci.cart_id = c.id
       WHERE c.user_id = ?`,
      [req.user.id]
    );

    return res.status(200).json({
      success: true,
      message: 'Cart cleared successfully.',
    });
  } catch (error) {
    console.error('Clear cart error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Unable to clear cart.',
    });
  }
};
