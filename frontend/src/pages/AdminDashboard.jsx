import React, { useState, useEffect, useCallback } from 'react';
import { bookingAPI, pembayaranAPI, barberAPI, layananAPI } from '../services/api';
import { serviceImage, formatPrice } from '../lib/images';
import OptimizedImage from '../components/OptimizedImage';

const TABS = [
  { id: 'bookings', label: 'Booking' },
  { id: 'payments', label: 'Pembayaran' },
  { id: 'barbers', label: 'Barber' },
  { id: 'services', label: 'Layanan' },
];

const STATUS_LABEL = {
  menunggu: 'Menunggu',
  selesai: 'Selesai',
  batal: 'Dibatalkan',
};

const STATUS_STYLE = {
  selesai: 'bg-green-100 text-green-800',
  batal: 'bg-red-100 text-red-800',
  menunggu: 'bg-orange-100 text-orange-800',
};

const METODE_LABEL = {
  tunai: 'Tunai',
  qris: 'QRIS',
  transfer: 'Transfer',
};

const METODE_STYLE = {
  tunai: 'bg-blue-100 text-blue-800',
  qris: 'bg-purple-100 text-purple-800',
  transfer: 'bg-green-100 text-green-800',
};

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [barbers, setBarbers] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [confirmCancelId, setConfirmCancelId] = useState(null);
  const [togglingBarberId, setTogglingBarberId] = useState(null);
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    totalRevenue: 0,
    activeBarbers: 0,
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setLoadError('');
      const [bookingsRes, paymentsRes, barbersRes, servicesRes] = await Promise.all([
        bookingAPI.getAll(),
        pembayaranAPI.getAll(),
        barberAPI.getAll(),
        layananAPI.getAll(),
      ]);

      const bookingsData = bookingsRes.data || [];
      const paymentsData = paymentsRes.data || [];
      const barbersData = barbersRes.data || [];

      setBookings(bookingsData);
      setPayments(paymentsData);
      setBarbers(barbersData);
      setServices(servicesRes.data || []);

      const totalRevenue = paymentsData.reduce((sum, p) => sum + parseFloat(p.jumlah), 0);
      const pending = bookingsData.filter((b) => b.status === 'menunggu').length;
      const active = barbersData.filter((b) => b.status === 'aktif').length;

      setStats({
        totalBookings: bookingsData.length,
        pendingBookings: pending,
        totalRevenue,
        activeBarbers: active,
      });
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      setLoadError('Data dashboard gagal dimuat. Periksa koneksi ke API lalu muat ulang.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = useCallback(async (bookingId, newStatus) => {
    try {
      await bookingAPI.updateStatus(bookingId, newStatus);
      setConfirmCancelId(null);
      await fetchDashboardData();
    } catch (error) {
      console.error('Failed to update status:', error);
      setLoadError('Status booking gagal diubah. Coba lagi.');
    }
  }, []);

  const handleToggleBarberStatus = useCallback(async (barber) => {
    const newStatus = barber.status === 'aktif' ? 'nonaktif' : 'aktif';
    const previousStatus = barber.status;
    // Optimistic update so the UI flips immediately.
    setBarbers((prev) =>
      prev.map((b) =>
        b.id_barber === barber.id_barber ? { ...b, status: newStatus } : b
      )
    );
    setTogglingBarberId(barber.id_barber);
    try {
      await barberAPI.update(barber.id_barber, {
        nama: barber.nama,
        status: newStatus,
        specialty: barber.specialty || null,
      });
    } catch (error) {
      console.error('Failed to update barber status:', error);
      // Roll back on failure.
      setBarbers((prev) =>
        prev.map((b) =>
          b.id_barber === barber.id_barber ? { ...b, status: previousStatus } : b
        )
      );
      setLoadError('Status barber gagal diubah. Coba lagi.');
    } finally {
      setTogglingBarberId(null);
    }
  }, []);

  const formatDate = (dateString) =>
    new Date(dateString).toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center bg-slate-50" role="status">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-indigo-600" aria-hidden="true" />
        <span className="sr-only">Memuat dashboard…</span>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total booking',
      value: stats.totalBookings,
      tone: 'text-navy-900',
      image: '/images/service-haircut.jpg',
    },
    {
      label: 'Menunggu',
      value: stats.pendingBookings,
      tone: 'text-orange-600',
      image: '/images/barber-hero.jpg',
    },
    {
      label: 'Total pendapatan',
      value: formatPrice(stats.totalRevenue),
      tone: 'text-green-600',
      image: '/images/service-styling.jpg',
    },
    {
      label: 'Barber aktif',
      value: stats.activeBarbers,
      tone: 'text-indigo-600',
      image: '/images/service-beard.jpg',
    },
  ];

  return (
    <div className="pt-8 pb-16 min-h-full bg-slate-50">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-navy-900 mb-2">Dashboard admin</h1>
          <p className="text-slate-600">Kelola booking, pembayaran, barber, dan layanan.</p>
        </div>

        {loadError && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700" role="alert">
            {loadError}
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          {statCards.map((card, idx) => (
            <div
              key={card.label}
              className="relative overflow-hidden rounded-xl bg-white p-6 shadow-lg animate-fade-up"
              style={{ animationDelay: `${idx * 0.08}s` }}
            >
              <OptimizedImage
                src={card.image.replace('.jpg', '')}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-[0.08] pointer-events-none"
                width={1200}
                height={800}
              />
              <div
                className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-white/40"
                aria-hidden="true"
              />
              <div className="relative">
                <div className={`text-2xl lg:text-3xl font-bold break-words ${card.tone}`}>
                  {card.value}
                </div>
                <div className="text-slate-600 mt-1">{card.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="border-b border-slate-200 overflow-x-auto">
            <div className="flex" role="tablist" aria-label="Bagian dashboard">
              {TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={active}
                    aria-controls={`panel-${tab.id}`}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setConfirmCancelId(null);
                    }}
                    className={`px-6 py-4 font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50'
                        : 'text-slate-600 hover:text-indigo-600'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-6">
            {/* Bookings Tab */}
            {activeTab === 'bookings' && (
              <div
                role="tabpanel"
                id="panel-bookings"
                aria-labelledby="tab-bookings"
              >
                <div className="overflow-x-auto" role="region" aria-labelledby="caption-bookings" tabIndex="0">
                  <table className="w-full">
                    <caption id="caption-bookings" className="sr-only">Daftar booking pelanggan</caption>
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th scope="col" className="text-left py-3 px-4 font-semibold text-slate-700">ID</th>
                      <th scope="col" className="text-left py-3 px-4 font-semibold text-slate-700">Pelanggan</th>
                      <th scope="col" className="text-left py-3 px-4 font-semibold text-slate-700">Barber</th>
                      <th scope="col" className="text-left py-3 px-4 font-semibold text-slate-700">Jadwal</th>
                      <th scope="col" className="text-left py-3 px-4 font-semibold text-slate-700">Total</th>
                      <th scope="col" className="text-left py-3 px-4 font-semibold text-slate-700">Status</th>
                      <th scope="col" className="text-left py-3 px-4 font-semibold text-slate-700">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-8 px-4 text-center text-slate-500">
                          Belum ada booking.
                        </td>
                      </tr>
                    )}
                    {bookings.map((booking) => (
                      <tr key={booking.id_booking} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-3 px-4">{booking.id_booking}</td>
                        <td className="py-3 px-4">
                          <div>
                            <div className="font-medium">{booking.pelanggan_nama}</div>
                            <div className="text-sm text-slate-500">{booking.pelanggan_hp}</div>
                          </div>
                        </td>
                        <td className="py-3 px-4">{booking.barber_nama}</td>
                        <td className="py-3 px-4">{formatDate(booking.jadwal)}</td>
                        <td className="py-3 px-4 font-semibold">{formatPrice(booking.total_harga)}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-medium ${
                              STATUS_STYLE[booking.status] || 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {STATUS_LABEL[booking.status] || booking.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {booking.status === 'menunggu' && confirmCancelId !== booking.id_booking && (
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleUpdateStatus(booking.id_booking, 'selesai')}
                                className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                              >
                                Selesaikan
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmCancelId(booking.id_booking)}
                                className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                              >
                                Batalkan
                              </button>
                            </div>
                          )}
                          {booking.status === 'menunggu' && confirmCancelId === booking.id_booking && (
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm text-slate-700">Yakin batalkan?</span>
                              <button
                                type="button"
                                onClick={() => handleUpdateStatus(booking.id_booking, 'batal')}
                                className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                              >
                                Ya, batalkan
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmCancelId(null)}
                                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm font-medium hover:border-slate-400 transition-colors"
                              >
                                Batal
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              </div>
            )}

            {/* Payments Tab */}
            {activeTab === 'payments' && (
              <div
                role="tabpanel"
                id="panel-payments"
                aria-labelledby="tab-payments"
              >
                <div className="overflow-x-auto" role="region" aria-labelledby="caption-payments" tabIndex="0">
                  <table className="w-full">
                    <caption id="caption-payments" className="sr-only">Daftar pembayaran</caption>
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th scope="col" className="text-left py-3 px-4 font-semibold text-slate-700">ID</th>
                      <th scope="col" className="text-left py-3 px-4 font-semibold text-slate-700">Pelanggan</th>
                      <th scope="col" className="text-left py-3 px-4 font-semibold text-slate-700">Barber</th>
                      <th scope="col" className="text-left py-3 px-4 font-semibold text-slate-700">Jumlah</th>
                      <th scope="col" className="text-left py-3 px-4 font-semibold text-slate-700">Metode</th>
                      <th scope="col" className="text-left py-3 px-4 font-semibold text-slate-700">Waktu bayar</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 px-4 text-center text-slate-500">
                          Belum ada pembayaran tercatat.
                        </td>
                      </tr>
                    )}
                    {payments.map((payment) => (
                      <tr key={payment.id_pembayaran} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-3 px-4">{payment.id_pembayaran}</td>
                        <td className="py-3 px-4">{payment.pelanggan_nama}</td>
                        <td className="py-3 px-4">{payment.barber_nama}</td>
                        <td className="py-3 px-4 font-semibold text-green-600">{formatPrice(payment.jumlah)}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-medium ${
                              METODE_STYLE[payment.metode] || 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {METODE_LABEL[payment.metode] || payment.metode}
                          </span>
                        </td>
                        <td className="py-3 px-4">{formatDate(payment.waktu_bayar)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              </div>
            )}

            {/* Barbers Tab */}
            {activeTab === 'barbers' && (
              <div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                role="tabpanel"
                id="panel-barbers"
                aria-labelledby="tab-barbers"
              >
                {barbers.map((barber) => (
                  <div
                    key={barber.id_barber}
                    className="relative overflow-hidden border-2 border-slate-200 rounded-xl p-6"
                  >
                    <OptimizedImage
                      src="/images/tools"
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover opacity-[0.07] pointer-events-none"
                      width={1200}
                      height={800}
                    />
                    <div className="relative">
                      <div className="flex items-center gap-4 mb-4">
                        <div
                          className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-2xl"
                          aria-hidden="true"
                        >
                          {barber.nama.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-bold text-lg">{barber.nama}</h3>
                          <p className="text-sm text-slate-600">{barber.specialty}</p>
                        </div>
                      </div>
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                          barber.status === 'aktif'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {barber.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleBarberStatus(barber)}
                        disabled={togglingBarberId === barber.id_barber}
                        aria-pressed={barber.status === 'aktif'}
                        aria-label={
                          barber.status === 'aktif'
                            ? `Nonaktifkan ${barber.nama}`
                            : `Aktifkan ${barber.nama}`
                        }
                        className={`mt-4 w-full rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-60 disabled:cursor-not-allowed ${
                          barber.status === 'aktif'
                            ? 'bg-red-500 hover:bg-red-600'
                            : 'bg-green-600 hover:bg-green-700'
                        }`}
                      >
                        {togglingBarberId === barber.id_barber ? (
                          <span className="inline-flex items-center justify-center gap-2">
                            <span
                              className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                              aria-hidden="true"
                            />
                            Memproses…
                          </span>
                        ) : barber.status === 'aktif' ? (
                          'Nonaktifkan'
                        ) : (
                          'Aktifkan'
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Services Tab */}
            {activeTab === 'services' && (
              <div
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                role="tabpanel"
                id="panel-services"
                aria-labelledby="tab-services"
              >
                {services.map((service) => (
                  <div
                    key={service.id_layanan}
                    className="relative overflow-hidden border-2 border-slate-200 rounded-xl p-6"
                  >
                    <OptimizedImage
                      src={serviceImage(service.nama_layanan).replace('.jpg', '')}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover opacity-[0.10] pointer-events-none"
                      width={1200}
                      height={800}
                    />
                    <div className="relative">
                      <h3 className="font-bold text-lg mb-2">{service.nama_layanan}</h3>
                      <p className="text-slate-600 text-sm mb-4">{service.deskripsi}</p>
                      <div className="flex justify-between items-center">
                        <span className="text-2xl font-bold text-indigo-600">
                          {formatPrice(service.harga)}
                        </span>
                        <span className="text-sm text-slate-500">
                          {service.durasi_menit} menit
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
