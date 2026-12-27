
import pool from '../config/database.js';
import {
  PutObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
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

// Get admin dashboard statistics
export const getDashboardStats = async (req, res) => {
  try {
    const [
      [productResult],
      [categoryResult],
      [orderResult],
      [customerResult],
      [revenueResult],
      [pendingResult],
    ] = await Promise.all([
      pool.query('SELECT COUNT(*) AS total FROM products'),

      pool.query('SELECT COUNT(*) AS total FROM categories'),

      pool.query('SELECT COUNT(*) AS total FROM orders'),

      pool.query(
        "SELECT COUNT(*) AS total FROM users WHERE role = 'customer'"
      ),

      pool.query(
        `SELECT COALESCE(SUM(total_amount), 0) AS total
         FROM orders
         WHERE status != 'cancelled'`
      ),

      pool.query(
        "SELECT COUNT(*) AS total FROM orders WHERE status = 'pending'"
      ),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalProducts: productResult[0].total,
        totalCategories: categoryResult[0].total,
        totalOrders: orderResult[0].total,
        totalCustomers: customerResult[0].total,
        totalRevenue: revenueResult[0].total,
        pendingOrders: pendingResult[0].total,
      },
    });
  } catch (error) {
    console.error('Dashboard statistics error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve dashboard statistics.',
    });
  }
};

const isValidId = (id) => /^\d+$/.test(String(id));

const getValidCategory = async (categoryId) => {
  const [categories] = await pool.execute(
    'SELECT id, name FROM categories WHERE id = ?',
    [categoryId]
  );

  return categories[0] || null;
};

// Get all products
export const getAdminProducts = async (req, res) => {
  try {
    const [products] = await pool.query(
      `SELECT
         p.*,
         c.name AS category_name
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ORDER BY p.id DESC`
    );

    const productsWithImages = await Promise.all(
      products.map(async (product) => ({
        ...product,
        image_key: product.image_url,
        image_url: await getProductImageUrl(product.image_url),
      }))
    );

    return res.status(200).json({
      success: true,
      count: productsWithImages.length,
      products: productsWithImages,
    });
  } catch (error) {
    console.error('Admin get products error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve products.',
    });
  }
};

// Add product
export const addAdminProduct = async (req, res) => {
  try {
    const {
      name,
      category_id,
      description,
      price,
      image_url,
      stock,
    } = req.body;

    if (
      !name?.trim() ||
      !category_id ||
      price === undefined ||
      stock === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: 'Name, category, price and stock are required.',
      });
    }

    if (
      !Number.isFinite(Number(price)) ||
      Number(price) < 0 ||
      !Number.isInteger(Number(stock)) ||
      Number(stock) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid price or stock quantity.',
      });
    }

    const category = await getValidCategory(category_id);

    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Selected category does not exist.',
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO products
       (name, category, category_id, description, price, image_url, stock)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        category.name,
        category.id,
        description || null,
        Number(price),
        image_url || null,
        Number(stock),
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Product added successfully.',
      productId: result.insertId,
    });
  } catch (error) {
    console.error('Admin add product error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to add product.',
    });
  }
};

// Update product
export const updateAdminProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    const {
      name,
      category_id,
      description,
      price,
      image_url,
      stock,
    } = req.body;

    const fields = [];
    const values = [];

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Product name cannot be empty.',
        });
      }

      fields.push('name = ?');
      values.push(name.trim());
    }

    if (category_id !== undefined) {
      const category = await getValidCategory(category_id);

      if (!category) {
        return res.status(400).json({
          success: false,
          message: 'Selected category does not exist.',
        });
      }

      fields.push('category_id = ?', 'category = ?');
      values.push(category.id, category.name);
    }

    if (description !== undefined) {
      fields.push('description = ?');
      values.push(description || null);
    }

    if (price !== undefined) {
      if (!Number.isFinite(Number(price)) || Number(price) < 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid price.',
        });
      }

      fields.push('price = ?');
      values.push(Number(price));
    }

    if (image_url !== undefined) {
      fields.push('image_url = ?');
      values.push(image_url || null);
    }

    if (stock !== undefined) {
      if (!Number.isInteger(Number(stock)) || Number(stock) < 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid stock quantity.',
        });
      }

      fields.push('stock = ?');
      values.push(Number(stock));
    }

    if (fields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No product details provided for update.',
      });
    }

    values.push(id);

    const [result] = await pool.execute(
      `UPDATE products
       SET ${fields.join(', ')}
       WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
    });
  } catch (error) {
    console.error('Admin update product error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to update product.',
    });
  }
};

// Delete product
export const deleteAdminProduct = async (req, res) => {
  let connection;

  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID.',
      });
    }

    connection = await pool.getConnection();
    await connection.beginTransaction();

    const [products] = await connection.execute(
      'SELECT id FROM products WHERE id = ? FOR UPDATE',
      [id]
    );

    if (products.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    const [activeOrders] = await connection.execute(
      `SELECT o.id
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE oi.product_id = ?
         AND o.status NOT IN ('delivered', 'cancelled')
       LIMIT 1
       FOR UPDATE`,
      [id]
    );

    if (activeOrders.length > 0) {
      await connection.rollback();
      return res.status(409).json({
        success: false,
        message: 'This product is linked to an order that is not delivered or cancelled and cannot be deleted.',
      });
    }

    await connection.execute(
      'DELETE FROM cart_items WHERE product_id = ?',
      [id]
    );

    await connection.execute(
      'DELETE FROM products WHERE id = ?',
      [id]
    );

    await connection.commit();

    return res.status(200).json({
      success: true,
      message: 'Product deleted successfully.',
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Product deletion rollback error:', rollbackError);
      }
    }

    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({
        success: false,
        message: 'This product is linked to a record that prevents deletion.',
      });
    }

    console.error('Admin delete product error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to delete product.',
    });
  } finally {
    connection?.release();
  }
};

// Get all categories
export const getAdminCategories = async (req, res) => {
  try {
    const [categories] = await pool.query(
      `SELECT
         c.id,
         c.name,
         c.description,
         c.created_at,
         COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id
       ORDER BY c.name`
    );

    return res.status(200).json({
      success: true,
      count: categories.length,
      categories,
    });
  } catch (error) {
    console.error('Get categories error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve categories.',
    });
  }
};

// Add category
export const addAdminCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required.',
      });
    }

    const [result] = await pool.execute(
      'INSERT INTO categories (name, description) VALUES (?, ?)',
      [name.trim(), description?.trim() || null]
    );

    return res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      categoryId: result.insertId,
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'Category already exists.',
      });
    }

    console.error('Add category error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to create category.',
    });
  }
};

// Update category
export const updateAdminCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    if (!isValidId(id) || !name?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Valid category ID and name are required.',
      });
    }

    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      const [categories] = await connection.execute(
        'SELECT id FROM categories WHERE id = ? FOR UPDATE',
        [id]
      );

      if (categories.length === 0) {
        await connection.rollback();

        return res.status(404).json({
          success: false,
          message: 'Category not found.',
        });
      }

      await connection.execute(
        'UPDATE categories SET name = ?, description = ? WHERE id = ?',
        [name.trim(), description?.trim() || null, id]
      );

      // Keep product category text synchronized
      await connection.execute(
        'UPDATE products SET category = ? WHERE category_id = ?',
        [name.trim(), id]
      );

      await connection.commit();

      return res.status(200).json({
        success: true,
        message: 'Category updated successfully.',
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'Category name already exists.',
      });
    }

    console.error('Update category error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to update category.',
    });
  }
};

// Delete category
export const deleteAdminCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID.',
      });
    }

    const [products] = await pool.execute(
      'SELECT COUNT(*) AS total FROM products WHERE category_id = ?',
      [id]
    );

    if (Number(products[0].total) > 0) {
      return res.status(409).json({
        success: false,
        message: 'Cannot delete a category that contains products.',
      });
    }

    const [result] = await pool.execute(
      'DELETE FROM categories WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Category deleted successfully.',
    });
  } catch (error) {
    console.error('Delete category error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to delete category.',
    });
  }
};

const LOW_STOCK_LIMIT = 5;

// Get inventory
export const getAdminInventory = async (req, res) => {
  try {
    const [inventory] = await pool.query(
      `SELECT
         p.id,
         p.name,
         p.stock,
         p.price,
         c.name AS category_name,
         CASE
           WHEN p.stock = 0 THEN 'out_of_stock'
           WHEN p.stock <= ${LOW_STOCK_LIMIT} THEN 'low_stock'
           ELSE 'in_stock'
         END AS stock_status
       FROM products p
       LEFT JOIN categories c ON c.id = p.category_id
       ORDER BY p.stock ASC`
    );

    return res.status(200).json({
      success: true,
      count: inventory.length,
      inventory,
    });
  } catch (error) {
    console.error('Get inventory error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve inventory.',
    });
  }
};

// Update product stock
export const updateAdminInventory = async (req, res) => {
  try {
    const { id } = req.params;
    const { stock } = req.body;

    if (
      !/^\d+$/.test(id) ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Valid product ID and non-negative stock quantity are required.',
      });
    }

    const [result] = await pool.execute(
      'UPDATE products SET stock = ? WHERE id = ?',
      [stock, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Inventory updated successfully.',
      productId: Number(id),
      availableStock: stock,
    });
  } catch (error) {
    console.error('Update inventory error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to update inventory.',
    });
  }
};

// Get all admin orders
export const getAdminOrders = async (req, res) => {
  try {
    const [orders] = await pool.query(
      `SELECT
         o.id,
         o.user_id,
         u.name AS customer_name,
         u.email AS customer_email,
         o.total_amount,
         o.status,
         o.created_at
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC`
    );

    if (orders.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        orders: [],
      });
    }

    const orderIds = orders.map((order) => order.id);
    const placeholders = orderIds.map(() => '?').join(',');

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
    console.error('Admin get orders error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve customer orders.',
    });
  }
};

// Update admin order status
export const updateAdminOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const allowedTransitions = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['shipped', 'cancelled'],
    shipped: ['delivered'],
    delivered: [],
    cancelled: [],
  };

  if (
    !/^\d+$/.test(id) ||
    typeof status !== 'string' ||
    !Object.hasOwn(allowedTransitions, status)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid order ID or status.',
    });
  }

  let connection;

  try {
    connection = await pool.getConnection();

    await connection.beginTransaction();

    const [orders] = await connection.execute(
      'SELECT id, status FROM orders WHERE id = ? FOR UPDATE',
      [id]
    );

    if (orders.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    const currentStatus = orders[0].status;

    if (!allowedTransitions[currentStatus]?.includes(status)) {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: `Cannot change order from ${currentStatus} to ${status}.`,
      });
    }

    if (status === 'confirmed') {
      const [items] = await connection.execute(
        `SELECT
           oi.product_id,
           oi.quantity,
           p.name,
           p.stock
         FROM order_items oi
         JOIN products p ON p.id = oi.product_id
         WHERE oi.order_id = ?
         ORDER BY p.id
         FOR UPDATE`,
        [id]
      );

      for (const item of items) {
        if (item.stock < item.quantity) {
          await connection.rollback();

          return res.status(409).json({
            success: false,
            message: `Cannot confirm order: insufficient stock for ${item.name}.`,
          });
        }

        const [stockResult] = await connection.execute(
          `UPDATE products
           SET stock = stock - ?
           WHERE id = ? AND stock >= ?`,
          [item.quantity, item.product_id, item.quantity]
        );

        if (stockResult.affectedRows !== 1) {
          await connection.rollback();

          return res.status(409).json({
            success: false,
            message: `Cannot confirm order: insufficient stock for ${item.name}.`,
          });
        }
      }
    }

    // Restore inventory only when cancelling an order previously confirmed.
    if (status === 'cancelled' && currentStatus === 'confirmed') {
      await connection.execute(
        `UPDATE products p
         JOIN order_items oi ON oi.product_id = p.id
         SET p.stock = p.stock + oi.quantity
         WHERE oi.order_id = ?`,
        [id]
      );
    }

    await connection.execute(
      'UPDATE orders SET status = ? WHERE id = ?',
      [status, id]
    );

    await connection.commit();

    return res.status(200).json({
      success: true,
      message: 'Order status updated successfully.',
      orderId: Number(id),
      status,
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Order rollback error:', rollbackError);
      }
    }

    console.error('Admin update order error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to update order status.',
    });
  } finally {
    connection?.release();
  }
};

// Upload product image to S3
export const uploadProductImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select an image.',
      });
    }

    const { productName } = req.body;

    if (!productName?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Product name is required.',
      });
    }

    const extensions = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };

    const extension = extensions[req.file.mimetype];

    if (!extension) {
      return res.status(400).json({
        success: false,
        message: 'Unsupported image format.',
      });
    }

    // Convert product name into an S3-friendly filename
    const fileName = productName
      .trim()
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    if (!fileName) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product name.',
      });
    }

    const key = `products/${fileName}.${extension}`;

    await s3.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET_NAME,
        Key: key,
        Body: req.file.buffer,
        ContentType: req.file.mimetype,
      })
    );

    return res.status(201).json({
      success: true,
      message: 'Product image uploaded successfully.',
      imageKey: key,
    });
  } catch (error) {
    console.error('Image upload error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to upload product image.',
    });
  }
};
