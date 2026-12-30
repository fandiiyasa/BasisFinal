import express from 'express';
import db from '../config/database.js';
import Joi from 'joi';

const router = express.Router();

// Validation schemas
const bookingSchema = Joi.object({
  id_pelanggan: Joi.number().integer().positive().required(),
  id_barber: Joi.number().integer().positive().required(),
  jadwal: Joi.date().iso().required(),
  status: Joi.string().valid('menunggu', 'selesai', 'batal').default('menunggu'),
  layanan: Joi.array().items(
    Joi.object({
      id_layanan: Joi.number().integer().positive().required()
    })
  ).min(1).required()
});

// GET /api/booking - Get all bookings with details
router.get('/', async (req, res, next) => {
  try {
    const { status, barber_id, date } = req.query;
    
    let query = `
      SELECT 
        b.id_booking,
        b.jadwal,
        b.status,
        b.created_at,
        p.id_pelanggan,
        p.nama AS pelanggan_nama,
        p.no_hp AS pelanggan_hp,
        br.id_barber,
        br.nama AS barber_nama,
        br.status AS barber_status,
        COALESCE(SUM(db.harga), 0) AS total_harga,
        GROUP_CONCAT(CONCAT(l.nama_layanan, ' (Rp', db.harga, ')') SEPARATOR ', ') AS layanan_detail
      FROM booking b
      JOIN pelanggan p ON b.id_pelanggan = p.id_pelanggan
      JOIN barber br ON b.id_barber = br.id_barber
      LEFT JOIN detail_booking db ON b.id_booking = db.id_booking
      LEFT JOIN layanan l ON db.id_layanan = l.id_layanan
      WHERE 1=1
    `;
    
    const params = [];
    
    if (status) {
      query += ' AND b.status = ?';
      params.push(status);
    }
    
    if (barber_id) {
      query += ' AND b.id_barber = ?';
      params.push(barber_id);
    }
    
    if (date) {
      query += ' AND DATE(b.jadwal) = ?';
      params.push(date);
    }
    
    query += ' GROUP BY b.id_booking ORDER BY b.jadwal DESC';
    
    const [rows] = await db.query(query, params);
    res.json({ success: true, data: rows });
  } catch (error) {
    next(error);
  }
});

// GET /api/booking/:id - Get booking detail by ID
router.get('/:id', async (req, res, next) => {
  try {
    const [bookings] = await db.query(`
      SELECT 
        b.*,
        p.nama AS pelanggan_nama,
        p.no_hp AS pelanggan_hp,
        p.email AS pelanggan_email,
        br.nama AS barber_nama,
        br.specialty AS barber_specialty
      FROM booking b
      JOIN pelanggan p ON b.id_pelanggan = p.id_pelanggan
      JOIN barber br ON b.id_barber = br.id_barber
      WHERE b.id_booking = ?
    `, [req.params.id]);
    
    if (bookings.length === 0) {
      return res.status(404).json({ success: false, error: 'Booking not found' });
    }
    
    const booking = bookings[0];
    
    // Get layanan details
    const [layanan] = await db.query(`
      SELECT 
        l.id_layanan,
        l.nama_layanan,
        db.harga,
        l.durasi_menit
      FROM detail_booking db
      JOIN layanan l ON db.id_layanan = l.id_layanan
      WHERE db.id_booking = ?
    `, [req.params.id]);
    
    booking.layanan = layanan;
    booking.total_harga = layanan.reduce((sum, l) => sum + parseFloat(l.harga), 0);
    
    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
});

// GET /api/booking/availability/check - Check barber availability
router.get('/availability/check', async (req, res, next) => {
  try {
    const { barber_id, jadwal } = req.query;
    
    if (!barber_id || !jadwal) {
      return res.status(400).json({ 
        success: false, 
        error: 'barber_id and jadwal are required' 
      });
    }
    
    const [existing] = await db.query(
      'SELECT id_booking FROM booking WHERE id_barber = ? AND jadwal = ? AND status != ?',
      [barber_id, jadwal, 'batal']
    );
    
    res.json({ 
      success: true, 
      available: existing.length === 0,
      message: existing.length > 0 ? 'Time slot already booked' : 'Time slot available'
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/booking - Create new booking
router.post('/', async (req, res, next) => {
  const connection = await db.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const { error, value } = bookingSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ success: false, error: error.details[0].message });
    }
    
    const { id_pelanggan, id_barber, jadwal, status, layanan } = value;
    
    // Check if barber exists and is active
    const [barbers] = await connection.query(
      'SELECT status FROM barber WHERE id_barber = ?',
      [id_barber]
    );
    
    if (barbers.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, error: 'Barber not found' });
    }
    
    if (barbers[0].status !== 'aktif') {
      await connection.rollback();
      return res.status(400).json({ success: false, error: 'Barber is not active' });
    }
    
    // Check double booking
    const [existing] = await connection.query(
      'SELECT id_booking FROM booking WHERE id_barber = ? AND jadwal = ? AND status != ?',
      [id_barber, jadwal, 'batal']
    );
    
    if (existing.length > 0) {
      await connection.rollback();
      return res.status(409).json({ 
        success: false, 
        error: 'Time slot already booked for this barber' 
      });
    }
    
    // Create booking
    const [bookingResult] = await connection.query(
      'INSERT INTO booking (id_pelanggan, id_barber, jadwal, status) VALUES (?, ?, ?, ?)',
      [id_pelanggan, id_barber, jadwal, status]
    );
    
    const id_booking = bookingResult.insertId;
    
    // Insert layanan details with price snapshot
    for (const item of layanan) {
      const [layananData] = await connection.query(
        'SELECT harga FROM layanan WHERE id_layanan = ?',
        [item.id_layanan]
      );
      
      if (layananData.length === 0) {
        await connection.rollback();
        return res.status(404).json({ 
          success: false, 
          error: `Service with ID ${item.id_layanan} not found` 
        });
      }
      
      await connection.query(
        'INSERT INTO detail_booking (id_booking, id_layanan, harga) VALUES (?, ?, ?)',
        [id_booking, item.id_layanan, layananData[0].harga]
      );
    }
    
    await connection.commit();
    
    res.status(201).json({ 
      success: true, 
      data: { id_booking, id_pelanggan, id_barber, jadwal, status },
      message: 'Booking created successfully'
    });
  } catch (error) {
    await connection.rollback();
    
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ 
        success: false, 
        error: 'Duplicate booking for this time slot' 
      });
    }
    
    next(error);
  } finally {
    connection.release();
  }
});

// PUT /api/booking/:id/status - Update booking status
router.put('/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    
    if (!['menunggu', 'selesai', 'batal'].includes(status)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Invalid status. Must be: menunggu, selesai, or batal' 
      });
    }
    
    const [result] = await db.query(
      'UPDATE booking SET status = ? WHERE id_booking = ?',
      [status, req.params.id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Booking not found' });
    }
    
    res.json({ success: true, message: 'Booking status updated successfully' });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/booking/:id - Delete booking
router.delete('/:id', async (req, res, next) => {
  try {
    const [result] = await db.query('DELETE FROM booking WHERE id_booking = ?', [req.params.id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Booking not found' });
    }
    
    res.json({ success: true, message: 'Booking deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
