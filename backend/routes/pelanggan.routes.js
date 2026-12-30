import express from 'express';
import db from '../config/database.js';
import Joi from 'joi';

const router = express.Router();

// Validation schema
const pelangganSchema = Joi.object({
  nama: Joi.string().max(100).required(),
  no_hp: Joi.string().pattern(/^[0-9]{10,15}$/).required(),
  email: Joi.string().email().allow(null, '')
});

// GET /api/pelanggan - Get all customers
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM pelanggan ORDER BY created_at DESC');
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
});

// GET /api/pelanggan/:id - Get customer by ID
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM pelanggan WHERE id_pelanggan = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Customer not found' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    next(error);
  }
});

// POST /api/pelanggan - Create new customer
router.post('/', async (req, res, next) => {
  try {
    const { error, value } = pelangganSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ success: false, error: error.details[0].message });
    }

    const { nama, no_hp, email } = value;
    const [result] = await db.query(
      'INSERT INTO pelanggan (nama, no_hp, email) VALUES (?, ?, ?)',
      [nama, no_hp, email || null]
    );

    res.status(201).json({ 
      success: true, 
      data: { id_pelanggan: result.insertId, nama, no_hp, email }
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, error: 'Phone number already exists' });
    }
    next(error);
  }
});

// PUT /api/pelanggan/:id - Update customer
router.put('/:id', async (req, res, next) => {
  try {
    const { error, value } = pelangganSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ success: false, error: error.details[0].message });
    }

    const { nama, no_hp, email } = value;
    const [result] = await db.query(
      'UPDATE pelanggan SET nama = ?, no_hp = ?, email = ? WHERE id_pelanggan = ?',
      [nama, no_hp, email || null, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Customer not found' });
    }

    res.json({ success: true, message: 'Customer updated successfully' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, error: 'Phone number already exists' });
    }
    next(error);
  }
});

// DELETE /api/pelanggan/:id - Delete customer
router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await db.query('DELETE FROM pelanggan WHERE id_pelanggan = ?', [req.params.id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Customer not found' });
    }

    res.json({ success: true, message: 'Customer deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
