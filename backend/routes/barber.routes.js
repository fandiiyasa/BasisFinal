import express from 'express';
import db from '../config/database.js';
import Joi from 'joi';

const router = express.Router();

// Validation schema
const barberSchema = Joi.object({
  nama: Joi.string().max(100).required(),
  status: Joi.string().valid('aktif', 'nonaktif').required(),
  specialty: Joi.string().max(200).allow(null, '')
});

// GET /api/barber - Get all barbers (with optional status filter)
router.get('/', async (req, res, next) => {
  try {
    const { status } = req.query;
    let query = 'SELECT * FROM barber';
    const params = [];

    if (status && ['aktif', 'nonaktif'].includes(status)) {
      query += ' WHERE status = ?';
      params.push(status);
    }

    query += ' ORDER BY nama ASC';
    
    const [rows] = await db.query(query, params);
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
});

// GET /api/barber/:id - Get barber by ID
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await db.query('SELECT * FROM barber WHERE id_barber = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Barber not found' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    next(error);
  }
});

// POST /api/barber - Create new barber
router.post('/', async (req, res, next) => {
  try {
    const { error, value } = barberSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ success: false, error: error.details[0].message });
    }

    const { nama, status, specialty } = value;
    const [result] = await db.query(
      'INSERT INTO barber (nama, status, specialty) VALUES (?, ?, ?)',
      [nama, status, specialty || null]
    );

    res.status(201).json({ 
      success: true, 
      data: { id_barber: result.insertId, nama, status, specialty }
    });
  } catch (error) {
    next(error);
  }
});

// PUT /api/barber/:id - Update barber
router.put('/:id', async (req, res, next) => {
  try {
    const { error, value } = barberSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ success: false, error: error.details[0].message });
    }

    const { nama, status, specialty } = value;
    const [result] = await db.query(
      'UPDATE barber SET nama = ?, status = ?, specialty = ? WHERE id_barber = ?',
      [nama, status, specialty || null, req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Barber not found' });
    }

    res.json({ success: true, message: 'Barber updated successfully' });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/barber/:id - Delete barber
router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await db.query('DELETE FROM barber WHERE id_barber = ?', [req.params.id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Barber not found' });
    }

    res.json({ success: true, message: 'Barber deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
