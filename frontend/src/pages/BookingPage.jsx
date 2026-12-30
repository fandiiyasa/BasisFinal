import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCircle, AlertCircle } from 'lucide-react';
import { pelangganAPI, barberAPI, layananAPI, bookingAPI } from '../services/api';
import { formatPrice } from '../lib/images';

const STEPS = ['Data diri', 'Barber & layanan', 'Tanggal & jam'];

const BookingPage = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Data
  const [barbers, setBarbers] = useState([]);
  const [services, setServices] = useState([]);
  const [availability, setAvailability] = useState({ checked: false, available: false });
  const [checking, setChecking] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    // Step 1: Personal info
    nama: '',
    no_hp: '',
    email: '',
    // Step 2: Service selection
    id_barber: '',
    selectedServices: [],
    // Step 3: Date & time
    jadwal_date: '',
    jadwal_time: '',
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      const [barbersRes, servicesRes] = await Promise.all([
        barberAPI.getAll('aktif'),
        layananAPI.getAll(),
      ]);
      setBarbers(barbersRes.data || []);
      setServices(servicesRes.data || []);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Changing the date or time invalidates a previous availability check
    if (name === 'jadwal_date' || name === 'jadwal_time') {
      setAvailability({ checked: false, available: false });
    }
  };

  const handleBarberSelect = (barberId) => {
    setFormData((prev) => ({ ...prev, id_barber: barberId.toString() }));
  };

  const handleServiceToggle = (serviceId) => {
    setFormData((prev) => ({
      ...prev,
      selectedServices: prev.selectedServices.includes(serviceId)
        ? prev.selectedServices.filter((id) => id !== serviceId)
        : [...prev.selectedServices, serviceId],
    }));
  };

  const checkAvailability = async () => {
    if (!formData.id_barber || !formData.jadwal_date || !formData.jadwal_time) {
      return;
    }

    setChecking(true);
    try {
      const jadwal = `${formData.jadwal_date} ${formData.jadwal_time}:00`;
      const response = await bookingAPI.checkAvailability(formData.id_barber, jadwal);
      setAvailability({ checked: true, available: response.available });
    } catch (err) {
      console.error('Availability check failed:', err);
      setAvailability({ checked: true, available: false });
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = async () => {
    setError('');
    setLoading(true);

    try {
      // Create or get customer
      let customerId;
      try {
        const customerRes = await pelangganAPI.create({
          nama: formData.nama,
          no_hp: formData.no_hp,
          email: formData.email || null,
        });
        customerId = customerRes.data.id_pelanggan;
      } catch (err) {
        if (err.error?.includes('already exists')) {
          // Find existing customer
          const allCustomers = await pelangganAPI.getAll();
          const existing = allCustomers.data.find((c) => c.no_hp === formData.no_hp);
          if (existing) {
            customerId = existing.id_pelanggan;
          } else {
            throw err;
          }
        } else {
          throw err;
        }
      }

      // Create booking
      const jadwal = `${formData.jadwal_date} ${formData.jadwal_time}:00`;
      await bookingAPI.create({
        id_pelanggan: customerId,
        id_barber: parseInt(formData.id_barber, 10),
        jadwal,
        layanan: formData.selectedServices.map((id) => ({ id_layanan: id })),
      });

      setSuccess(true);
    } catch (err) {
      const raw = err?.error || '';
      if (raw.toLowerCase().includes('already booked')) {
        setError('Slot ini baru saja terisi. Pilih jam lain lalu cek ketersediaan lagi.');
      } else {
        setError(raw || 'Booking gagal. Silakan coba lagi.');
      }
    } finally {
      setLoading(false);
    }
  };

  const totalPrice = formData.selectedServices.reduce((sum, id) => {
    const service = services.find((s) => s.id_layanan === id);
    return sum + (service ? parseFloat(service.harga) : 0);
  }, 0);

  const today = new Date().toISOString().split('T')[0];

  const canProceedStep1 = formData.nama.trim() && formData.no_hp.length >= 10;
  const canProceedStep2 = formData.id_barber && formData.selectedServices.length > 0;
  const canProceedStep3 =
    formData.jadwal_date &&
    formData.jadwal_time &&
    availability.checked &&
    availability.available;

  if (success) {
    return (
      <div className="pt-24 pb-20 min-h-screen bg-slate-50 flex items-center justify-center">
        <div
          className="bg-white rounded-2xl shadow-2xl p-10 md:p-12 text-center max-w-md animate-fade-in"
          role="status"
        >
          <div className="w-20 h-20 bg-green-100 text-green-700 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10" aria-hidden="true" />
          </div>
          <h2 className="text-3xl font-bold text-navy-900 mb-4">Booking terkonfirmasi</h2>
          <p className="text-slate-600 mb-8">
            Jadwal Anda sudah tercatat. Datang sesuai jam yang dipilih dan sebutkan nomor
            booking Anda di meja kasir.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/" className="btn-primary">
              Kembali ke beranda
            </Link>
            <Link to="/booking" className="btn-outline">
              Pesan lagi
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <p className="text-indigo-600 font-semibold mb-2">Pesan jadwal</p>
          <h1 className="text-4xl md:text-5xl font-bold text-navy-900 mb-4">
            Pesan{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
              kursi Anda.
            </span>
          </h1>
          <p className="text-slate-600">Tiga langkah singkat, slot langsung terkunci.</p>
        </div>

        {/* Progress Steps */}
        <ol className="flex items-start max-w-xl mx-auto mb-12" aria-label="Langkah pemesanan">
          {STEPS.map((label, idx) => {
            const stepNum = idx + 1;
            const done = step > stepNum;
            const active = step === stepNum;
            return (
              <li key={label} className="flex-1 flex flex-col items-center relative">
                {idx > 0 && (
                  <span
                    aria-hidden="true"
                    className={`absolute top-[22px] -left-1/2 w-full h-1 rounded transition-colors ${
                      step >= stepNum ? 'bg-indigo-600' : 'bg-slate-200'
                    }`}
                  />
                )}
                <span
                  aria-hidden="true"
                  className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-colors ${
                    step >= stepNum ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {done ? <Check className="w-5 h-5" aria-hidden="true" /> : stepNum}
                </span>
                <span
                  className={`mt-2 block text-center text-sm font-medium ${
                    active ? 'text-indigo-700' : 'text-slate-600'
                  }`}
                  aria-current={active ? 'step' : undefined}
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ol>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 text-red-700" role="alert">
              {error}
            </div>
          )}

          {/* Step 1: Personal Info */}
          {step === 1 && (
            <div className="animate-fade-slide">
              <h2 className="text-2xl font-bold mb-6">Data diri</h2>
              <div className="space-y-4">
                <div>
                  <label htmlFor="nama" className="block text-sm font-medium text-slate-700 mb-2">
                    Nama lengkap <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="nama"
                    type="text"
                    name="nama"
                    value={formData.nama}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="Mis. Budi Santoso"
                    autoComplete="name"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="no_hp" className="block text-sm font-medium text-slate-700 mb-2">
                    Nomor HP <span aria-hidden="true">*</span>
                    <span className="font-normal text-slate-500"> (10–15 digit)</span>
                  </label>
                  <input
                    id="no_hp"
                    type="tel"
                    name="no_hp"
                    value={formData.no_hp}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="0812 3456 7890"
                    autoComplete="tel"
                    inputMode="tel"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                    Email <span className="font-normal text-slate-500">(opsional)</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="nama@email.com"
                    autoComplete="email"
                  />
                </div>
              </div>
              <div className="mt-8 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={!canProceedStep1}
                  className="btn-primary"
                >
                  Lanjut
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Choose Barber & Services */}
          {step === 2 && (
            <div className="animate-fade-slide">
              <h2 className="text-2xl font-bold mb-6">Pilih barber &amp; layanan</h2>

              {/* Choose Barber */}
              <fieldset className="mb-8">
                <legend className="block text-sm font-medium text-slate-700 mb-4">
                  Pilih barber <span aria-hidden="true">*</span>
                </legend>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {barbers.map((barber) => {
                    const selected = formData.id_barber === barber.id_barber.toString();
                    return (
                      <button
                        key={barber.id_barber}
                        type="button"
                        onClick={() => handleBarberSelect(barber.id_barber)}
                        aria-pressed={selected}
                        className={`relative p-4 rounded-xl border-2 text-left transition-colors ${
                          selected
                            ? 'border-indigo-600 bg-indigo-50'
                            : 'border-slate-200 bg-white hover:border-indigo-300'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className="w-12 h-12 shrink-0 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold"
                            aria-hidden="true"
                          >
                            {barber.nama.charAt(0)}
                          </span>
                          <span>
                            <span className="block font-semibold text-navy-900">{barber.nama}</span>
                            <span className="block text-sm text-slate-600">
                              {barber.specialty}
                            </span>
                          </span>
                        </span>
                        {selected && (
                          <span className="absolute top-3 right-3 text-indigo-600" aria-hidden="true">
                            <CheckCircle className="w-5 h-5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Choose Services */}
              <fieldset>
                <legend className="block text-sm font-medium text-slate-700 mb-4">
                  Pilih layanan <span aria-hidden="true">*</span>
                  <span className="font-normal text-slate-500"> (boleh lebih dari satu)</span>
                </legend>
                <div className="space-y-3">
                  {services.map((service) => {
                    const selected = formData.selectedServices.includes(service.id_layanan);
                    return (
                      <button
                        key={service.id_layanan}
                        type="button"
                        onClick={() => handleServiceToggle(service.id_layanan)}
                        aria-pressed={selected}
                        className={`w-full p-4 rounded-xl border-2 text-left flex items-center justify-between gap-4 transition-colors ${
                          selected
                            ? 'border-indigo-600 bg-indigo-50'
                            : 'border-slate-200 bg-white hover:border-indigo-300'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className={`w-6 h-6 shrink-0 rounded flex items-center justify-center border-2 transition-colors ${
                              selected
                                ? 'bg-indigo-600 border-indigo-600 text-white'
                                : 'bg-white border-slate-300'
                            }`}
                            aria-hidden="true"
                          >
                            {selected && <Check className="w-4 h-4" />}
                          </span>
                          <span>
                            <span className="block font-semibold text-navy-900">
                              {service.nama_layanan}
                            </span>
                            <span className="block text-sm text-slate-600">
                              {service.durasi_menit} menit
                            </span>
                          </span>
                        </span>
                        <span className="font-bold text-indigo-600 shrink-0">
                          {formatPrice(service.harga)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {formData.selectedServices.length > 0 && (
                  <div className="mt-6 p-4 bg-indigo-50 rounded-lg">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold">Total</span>
                      <span className="text-2xl font-bold text-indigo-600">
                        {formatPrice(totalPrice)}
                      </span>
                    </div>
                    <div className="text-sm text-slate-600 mt-1">
                      {formData.selectedServices.length} layanan dipilih
                    </div>
                  </div>
                )}
              </fieldset>

              <div className="mt-8 flex justify-between">
                <button type="button" onClick={() => setStep(1)} className="btn-outline">
                  Kembali
                </button>
                <button type="button" onClick={() => setStep(3)} disabled={!canProceedStep2} className="btn-primary">
                  Lanjut
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Date & Time */}
          {step === 3 && (
            <div className="animate-fade-slide">
              <h2 className="text-2xl font-bold mb-6">Pilih tanggal &amp; jam</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label htmlFor="jadwal_date" className="block text-sm font-medium text-slate-700 mb-2">
                    Tanggal <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="jadwal_date"
                    type="date"
                    name="jadwal_date"
                    value={formData.jadwal_date}
                    onChange={handleInputChange}
                    min={today}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="jadwal_time" className="block text-sm font-medium text-slate-700 mb-2">
                    Jam <span aria-hidden="true">*</span>
                    <span className="font-normal text-slate-500"> (09.00–21.00)</span>
                  </label>
                  <input
                    id="jadwal_time"
                    type="time"
                    name="jadwal_time"
                    value={formData.jadwal_time}
                    onChange={handleInputChange}
                    min="09:00"
                    max="21:00"
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={checkAvailability}
                disabled={!formData.jadwal_date || !formData.jadwal_time || checking}
                className="w-full py-3 rounded-lg font-semibold transition-colors bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:pointer-events-none"
              >
                {checking ? 'Mengecek ketersediaan…' : 'Cek ketersediaan'}
              </button>

              {availability.checked && (
                <div
                  role="status"
                  className={`mt-4 p-4 rounded-lg flex items-start gap-3 animate-fade-up ${
                    availability.available
                      ? 'bg-green-50 border border-green-200 text-green-800'
                      : 'bg-red-50 border border-red-200 text-red-800'
                  }`}
                >
                  {availability.available ? (
                    <CheckCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <span>
                    {availability.available
                      ? 'Slot ini tersedia. Anda bisa lanjut mengonfirmasi booking.'
                      : 'Slot ini sudah terisi. Pilih tanggal atau jam lain, lalu cek lagi.'}
                  </span>
                </div>
              )}

              {/* Booking Summary */}
              <div className="mt-8 p-6 bg-slate-50 rounded-lg">
                <h3 className="font-bold mb-4">Ringkasan booking</h3>
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-600">Pelanggan</dt>
                    <dd className="font-medium">{formData.nama}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-600">Nomor HP</dt>
                    <dd className="font-medium">{formData.no_hp}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-600">Barber</dt>
                    <dd className="font-medium">
                      {barbers.find((b) => b.id_barber.toString() === formData.id_barber)?.nama}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-600">Layanan</dt>
                    <dd className="font-medium">{formData.selectedServices.length} layanan</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-600">Tanggal &amp; jam</dt>
                    <dd className="font-medium">
                      {formData.jadwal_date || '—'} pukul {formData.jadwal_time || '—'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4 pt-4 border-t border-slate-200 text-lg">
                    <dt className="font-bold">Total</dt>
                    <dd className="font-bold text-indigo-600">{formatPrice(totalPrice)}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8 flex justify-between">
                <button type="button" onClick={() => setStep(2)} className="btn-outline">
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={!canProceedStep3 || loading}
                  className="btn-primary"
                >
                  {loading ? 'Memproses…' : 'Konfirmasi booking'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingPage;
