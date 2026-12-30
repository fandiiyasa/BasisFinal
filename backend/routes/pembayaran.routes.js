import express from 'express';
import db from '../config/database.js';
import Joi from 'joi';

const router = express.Router();

// Validation schema
const pembayaranSchema = Joi.object({
  id_booking: Joi.number().integer().positive().required(),
  jumlah: Joi.number().positive().required(),
  metode: Joi.string().valid('tunai', 'qris', 'transfer').required(),
  waktu_bayar: Joi.date().iso().required()
});

// GET /api/pembayaran - Get all payments
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        p.*,
        b.jadwal,
        b.status AS booking_status,
        pel.nama AS pelanggan_nama,
        br.nama AS barber_nama
      FROM pembayaran p
      JOIN booking b ON p.id_booking = b.id_booking
      JOIN pelanggan pel ON b.id_pelanggan = pel.id_pelanggan
      JOIN barber br ON b.id_barber = br.id_barber
      ORDER BY p.waktu_bayar DESC
    `);
    
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
});

// GET /api/pembayaran/:id - Get payment by ID
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        p.*,
        b.jadwal,
        b.status AS booking_status,
        pel.nama AS pelanggan_nama,
        pel.no_hp AS pelanggan_hp,
        br.nama AS barber_nama
      FROM pembayaran p
      JOIN booking b ON p.id_booking = b.id_booking
      JOIN pelanggan pel ON b.id_pelanggan = pel.id_pelanggan
      JOIN barber br ON b.id_barber = br.id_barber
      WHERE p.id_pembayaran = ?
    `, [req.params.id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Payment not found' });
    }
    
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    next(error);
  }
});

// GET /api/pembayaran/booking/:booking_id - Get payment by booking ID
router.get('/booking/:booking_id', async (req, res, next) => {
  try {
    const [rows] = await db.query(`
      SELECT p.* FROM pembayaran p WHERE p.id_booking = ?
    `, [req.params.booking_id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Payment not found for this booking' });
    }
    
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    next(error);
  }
});

// POST /api/pembayaran - Create payment
router.post('/', async (req, res, next) => {
  try {
    const { error, value } = pembayaranSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ success: false, error: error.details[0].message });
    }
    
    const { id_booking, jumlah, metode, waktu_bayar } = value;
    
    // Check if booking exists
    const [booking] = await db.query(
      'SELECT id_booking, status FROM booking WHERE id_booking = ?',
      [id_booking]
    );
    
    if (booking.length === 0) {
      return res.status(404).json({ success: false, error: 'Booking not found' });
    }
    
    if (booking[0].status === 'batal') {
      return res.status(400).json({ 
        success: false, 
        error: 'Cannot create payment for cancelled booking' 
      });
    }
    
    // Check if payment already exists for this booking
    const [existingPayment] = await db.query(
      'SELECT id_pembayaran FROM pembayaran WHERE id_booking = ?',
      [id_booking]
    );
    
    if (existingPayment.length > 0) {
      return res.status(409).json({ 
        success: false, 
        error: 'Payment already exists for this booking' 
      });
    }
    
    // Calculate expected total from detail_booking
    const [details] = await db.query(
      'SELECT SUM(harga) AS total FROM detail_booking WHERE id_booking = ?',
      [id_booking]
    );
    
    const expectedTotal = parseFloat(details[0].total || 0);
    
    if (Math.abs(jumlah - expectedTotal) > 0.01) {
      return res.status(400).json({ 
        success: false, 
        error: `Payment amount (${jumlah}) does not match booking total (${expectedTotal})` 
      });
    }
    
    // Create payment
    const [result] = await db.query(
      'INSERT INTO pembayaran (id_booking, jumlah, metode, waktu_bayar) VALUES (?, ?, ?, ?)',
      [id_booking, jumlah, metode, waktu_bayar]
    );
    
    // Update booking status to 'selesai'
    await db.query(
      'UPDATE booking SET status = ? WHERE id_booking = ?',
      ['selesai', id_booking]
    );
    
    res.status(201).json({ 
      success: true, 
      data: { id_pembayaran: result.insertId, id_booking, jumlah, metode, waktu_bayar },
      message: 'Payment created successfully'
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ 
        success: false, 
        error: 'Payment already exists for this booking' 
      });
    }
    next(error);
  }
});

// DELETE /api/pembayaran/:id - Delete payment
router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await db.query('DELETE FROM pembayaran WHERE id_pembayaran = ?', [req.params.id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Payment not found' });
    }
    
    res.json({ success: true, message: 'Payment deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
