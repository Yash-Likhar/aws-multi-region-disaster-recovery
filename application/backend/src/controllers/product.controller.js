
import pool from '../config/database.js';
import { GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import s3 from '../config/s3.js';

const transientConnectionErrors = new Set([
  'ECONNRESET',
  'ECONNREFUSED',
  'ETIMEDOUT',
  'PROTOCOL_CONNECTION_LOST',
]);

const queryWithRetry = async (query, parameters = [], attempts = 2) => {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await pool.execute(query, parameters);
    } catch (error) {
      if (
        attempt === attempts ||
        !transientConnectionErrors.has(error.code)
      ) {
        throw error;
      }

      await new Promise(resolve => setTimeout(resolve, 100 * attempt));
    }
  }
};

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

// Get all products
export const getAllProducts = async (req, res) => {
  try {
    const [products] = await queryWithRetry(
      'SELECT * FROM products ORDER BY id DESC'
    );

    const productsWithImages = await Promise.all(
      products.map(async (product) => ({
        ...product,
        image_url: await getProductImageUrl(product.image_url),
      }))
    );

    return res.status(200).json({
      success: true,
      count: productsWithImages.length,
      products: productsWithImages,
    });
  } catch (error) {
    console.error('Get products error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch products.',
    });
  }
};

// Get product by ID
export const getProductById = async (req, res) => {
  try {
    const [products] = await queryWithRetry(
      'SELECT * FROM products WHERE id = ?',
      [req.params.id]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    const product = {
      ...products[0],
      image_url: await getProductImageUrl(products[0].image_url),
    };

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error('Get product error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch product.',
    });
  }
};

// Get categories
export const getCategories = async (req, res) => {
  try {
    const [categories] = await queryWithRetry(
      `SELECT
        c.id,
        c.name,
        c.description,
        COUNT(p.id) AS product_count
       FROM categories c
       LEFT JOIN products p ON p.category_id = c.id
       GROUP BY c.id, c.name, c.description
       ORDER BY c.name ASC`
    );

    return res.status(200).json({ categories });
  } catch (error) {
    console.error('Get categories error:', error);

    return res.status(500).json({
      message: 'Unable to fetch categories.',
    });
  }
};
