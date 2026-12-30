import express from 'express';
import db from '../config/database.js';
import Joi from 'joi';

const router = express.Router();

// Validation schema
const layananSchema = Joi.object({
  nama_layanan: Joi.string().max(100).required(),
  harga: Joi.number().positive().required(),
  durasi_menit: Joi.number().integer().positive().required(),
  deskripsi: Joi.string().allow(null, '')
});

// GET /api/layanan - Get all services
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM layanan ORDER BY harga ASC');
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
});

// GET /api/layanan/:id - Get service by ID
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM layanan WHERE id_layanan = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Service not found' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    next(error);
  }
});

// POST /api/layanan - Create new service
router.post('/', async (req, res, next) => {
  try {
    const { error, value } = layananSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ success: false, error: error.details[0].message });
    }

    const { nama_layanan, harga, durasi_menit, deskripsi } = value;
    const [result] = await db.query(
      'INSERT INTO layanan (nama_layanan, harga, durasi_menit, deskripsi) VALUES (?, ?, ?, ?)',
      [nama_layanan, harga, durasi_menit, deskripsi || null]
    );

    res.status(201).json({ 
      success: true, 
      data: { id_layanan: result.insertId, nama_layanan, harga, durasi_menit, deskripsi }
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/layanan/:id - Update service
router.put('/:id', async (req, res, next) => {
  try {
    const { error, value } = layananSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ success: false, error: error.details[0].message });
    }

    const { nama_layanan, harga, durasi_menit, deskripsi } = value;
    const [result] = await db.query(
      'UPDATE layanan SET nama_layanan = ?, harga = ?, durasi_menit = ?, deskripsi = ? WHERE id_layanan = ?',
      [nama_layanan, harga, durasi_menit, deskripsi || null, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Service not found' });
    }

    res.json({ success: true, message: 'Service updated successfully' });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/layanan/:id - Delete service
router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await db.query('DELETE FROM layanan WHERE id_layanan = ?', [req.params.id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Service not found' });
    }

    res.json({ success: true, message: 'Service deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
