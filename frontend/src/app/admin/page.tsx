'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { adminApi } from '@/lib/api';
import { useAuthStore } from '@/lib/authStore';
import { useCurrencyStore } from '@/lib/currencyStore';
import {
  LayoutDashboard, CalendarDays, Utensils, PlusCircle,
  Loader2, TrendingUp, Users, DollarSign, Activity,
  CheckCircle, XCircle, Clock
} from 'lucide-react';
import toast from 'react-hot-toast';

type Tab = 'overview' | 'bookings' | 'meals' | 'add-room' | 'add-experience';

const STATUS_ACTIONS: Record<string, string[]> = {
  pending:   ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

export default function AdminPage() {
  const router = useRouter();
  const { user, isLoading } = useAuthStore();
  const convert = useCurrencyStore(s => s.convert);
  const [tab, setTab] = useState<Tab>('overview');
  const [stats, setStats] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [meals, setMeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New room form
  const [roomForm, setRoomForm] = useState({ name: '', description: '', type: 'standard', max_guests: 2, base_price: '', amenities: '' });
  // New experience form
  const [expForm, setExpForm] = useState({ name: '', description: '', category: 'outdoor', duration_hours: '', base_price: '', max_participants: 10 });

  useEffect(() => {
    if (!isLoading && (!user || user.role !== 'admin')) router.push('/');
  }, [user, isLoading]);

  useEffect(() => {
    if (!user || user.role !== 'admin') return;
    Promise.all([
      adminApi.getStats().then(r => setStats(r.data)),
      adminApi.getBookings().then(r => setBookings(r.data.bookings)),
      adminApi.getMeals().then(r => setMeals(r.data.meals)),
    ]).finally(() => setLoading(false));
  }, [user]);

  const updateBooking = async (id: string, status: string) => {
    try {
      await adminApi.updateBooking(id, { status });
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
      toast.success('Booking updated');
    } catch {
      toast.error('Update failed');
    }
  };

  const submitRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.createRoom({
        ...roomForm,
        base_price: parseFloat(roomForm.base_price),
        amenities: roomForm.amenities.split(',').map(s => s.trim()).filter(Boolean),
        max_guests: Number(roomForm.max_guests),
      });
      toast.success('Room created!');
      setRoomForm({ name: '', description: '', type: 'standard', max_guests: 2, base_price: '', amenities: '' });
    } catch {
      toast.error('Failed to create room');
    }
  };

  const submitExp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.createExperience({
        ...expForm,
        base_price: parseFloat(expForm.base_price),
        duration_hours: parseFloat(expForm.duration_hours),
        max_participants: Number(expForm.max_participants),
      });
      toast.success('Experience created!');
      setExpForm({ name: '', description: '', category: 'outdoor', duration_hours: '', base_price: '', max_participants: 10 });
    } catch {
      toast.error('Failed to create experience');
    }
  };

  if (isLoading || loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-forest-500" />
    </div>
  );

  if (!user || user.role !== 'admin') return null;

  const TABS: { id: Tab; label: string; icon: any }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'bookings', label: 'Bookings', icon: CalendarDays },
    { id: 'meals', label: 'Meals', icon: Utensils },
    { id: 'add-room', label: 'Add Room', icon: PlusCircle },
    { id: 'add-experience', label: 'Add Experience', icon: PlusCircle },
  ];

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="bg-forest-900 text-white py-6 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="font-serif text-2xl font-bold">Admin Dashboard</h1>
          <p className="text-forest-300 text-sm mt-1">Village Canopy management panel</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">

          {/* Sidebar */}
          <aside className="lg:w-52 shrink-0">
            <nav className="space-y-1">
              {TABS.map(t => (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-left transition-all ${
                    tab === t.id ? 'bg-forest-600 text-white' : 'text-stone-600 hover:bg-white hover:shadow-sm'
                  }`}>
                  <t.icon className="w-4 h-4" /> {t.label}
                </button>
              ))}
            </nav>
          </aside>

          {/* Main content */}
          <main className="flex-1 min-w-0">

            {/* Overview */}
            {tab === 'overview' && stats && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: 'Total guests', value: stats.total_guests, icon: Users, color: 'text-forest-600' },
                    { label: 'Total bookings', value: stats.total_bookings, icon: CalendarDays, color: 'text-earth-600' },
                    { label: 'Revenue', value: convert(stats.total_revenue), icon: DollarSign, color: 'text-green-600' },
                    { label: 'Active experiences', value: stats.active_experiences, icon: Activity, color: 'text-sky-600' },
                  ].map(s => (
                    <div key={s.label} className="bg-white rounded-2xl shadow-sm p-5">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-sm text-stone-500">{s.label}</p>
                        <s.icon className={`w-5 h-5 ${s.color}`} />
                      </div>
                      <p className="font-serif text-2xl font-bold text-stone-800">{s.value}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                  <h2 className="font-semibold mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-forest-600" /> Booking status breakdown
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {Object.entries(stats.booking_status || {}).map(([status, count]) => (
                      <div key={status} className="p-4 bg-stone-50 rounded-xl text-center">
                        <p className="font-bold text-2xl text-stone-800">{count as number}</p>
                        <p className="text-sm text-stone-500 capitalize mt-1">{status}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Bookings */}
            {tab === 'bookings' && (
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="p-5 border-b border-stone-100">
                  <h2 className="font-semibold text-lg">All Bookings</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-stone-50 text-stone-500 text-xs uppercase tracking-wide">
                      <tr>
                        {['Guest', 'Type', 'Dates', 'Amount', 'Status', 'Actions'].map(h => (
                          <th key={h} className="px-4 py-3 text-left font-medium">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-50">
                      {bookings.map(b => (
                        <tr key={b.id} className="hover:bg-stone-50">
                          <td className="px-4 py-3">
                            <p className="font-medium text-stone-800">{b.users?.full_name}</p>
                            <p className="text-stone-400 text-xs">{b.users?.email}</p>
                          </td>
                          <td className="px-4 py-3 capitalize text-stone-600">{b.booking_type}</td>
                          <td className="px-4 py-3 text-stone-500">
                            {b.check_in ? `${b.check_in} → ${b.check_out || '—'}` : b.experience_slots?.slot_date || '—'}
                          </td>
                          <td className="px-4 py-3 font-semibold text-forest-700">{convert(b.final_amount)}</td>
                          <td className="px-4 py-3">
                            <span className={`badge capitalize ${
                              b.status === 'confirmed' ? 'bg-forest-100 text-forest-700' :
                              b.status === 'cancelled' ? 'bg-red-100 text-red-600' :
                              b.status === 'completed' ? 'bg-stone-100 text-stone-600' :
                              'bg-amber-100 text-amber-700'
                            }`}>{b.status}</span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex gap-1">
                              {STATUS_ACTIONS[b.status]?.map(action => (
                                <button key={action} onClick={() => updateBooking(b.id, action)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                                    action === 'confirmed' ? 'bg-forest-100 text-forest-700 hover:bg-forest-200' :
                                    action === 'completed' ? 'bg-sky-100 text-sky-700 hover:bg-sky-200' :
                                    'bg-red-100 text-red-600 hover:bg-red-200'
                                  }`}>
                                  {action === 'confirmed' ? <CheckCircle className="w-3 h-3 inline mr-1" /> :
                                   action === 'cancelled' ? <XCircle className="w-3 h-3 inline mr-1" /> :
                                   <Clock className="w-3 h-3 inline mr-1" />}
                                  {action}
                                </button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {bookings.length === 0 && (
                    <div className="text-center py-12 text-stone-400">No bookings yet.</div>
                  )}
                </div>
              </div>
            )}

            {/* Meals */}
            {tab === 'meals' && (
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <div className="p-5 border-b border-stone-100">
                  <h2 className="font-semibold text-lg">Upcoming Meal Requirements</h2>
                </div>
                {meals.length === 0 ? (
                  <div className="text-center py-12 text-stone-400">No meal preferences logged yet.</div>
                ) : (
                  <div className="divide-y divide-stone-50">
                    {meals.map((m: any) => (
                      <div key={m.id} className="px-5 py-4 flex items-center gap-4">
                        <div className="w-10 h-10 bg-earth-50 rounded-xl flex items-center justify-center shrink-0">
                          <Utensils className="w-5 h-5 text-earth-500" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-stone-800">{m.bookings?.users?.full_name}</p>
                          <p className="text-sm text-stone-500 capitalize">{m.meal_date} · {m.meal_type} · {m.preference}</p>
                          {m.special_requests && <p className="text-xs text-stone-400 mt-0.5">{m.special_requests}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Add Room */}
            {tab === 'add-room' && (
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h2 className="font-semibold text-lg mb-6">Add New Room</h2>
                <form onSubmit={submitRoom} className="space-y-4 max-w-lg">
                  <div>
                    <label className="label">Room name</label>
                    <input value={roomForm.name} onChange={e => setRoomForm(p => ({ ...p, name: e.target.value }))} className="input" placeholder="Forest Deluxe Room" required />
                  </div>
                  <div>
                    <label className="label">Description</label>
                    <textarea value={roomForm.description} onChange={e => setRoomForm(p => ({ ...p, description: e.target.value }))} className="input resize-none" rows={3} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">Type</label>
                      <select value={roomForm.type} onChange={e => setRoomForm(p => ({ ...p, type: e.target.value }))} className="input">
                        {['standard', 'deluxe', 'family', 'suite'].map(t => <option key={t} value={t} className="capitalize">{t}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label">Max guests</label>
                      <input type="number" min={1} max={10} value={roomForm.max_guests}
                        onChange={e => setRoomForm(p => ({ ...p, max_guests: Number(e.target.value) }))} className="input" />
                    </div>
                  </div>
                  <div>
                    <label className="label">Base price per night (₹)</label>
                    <input type="number" value={roomForm.base_price} onChange={e => setRoomForm(p => ({ ...p, base_price: e.target.value }))} className="input" placeholder="3500" required />
                  </div>
                  <div>
                    <label className="label">Amenities (comma-separated)</label>
                    <input value={roomForm.amenities} onChange={e => setRoomForm(p => ({ ...p, amenities: e.target.value }))} className="input" placeholder="WiFi, AC, Hot water, Forest view" />
                  </div>
                  <button type="submit" className="btn-primary">Create Room</button>
                </form>
              </div>
            )}

            {/* Add Experience */}
            {tab === 'add-experience' && (
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h2 className="font-semibold text-lg mb-6">Add New Experience</h2>
                <form onSubmit={submitExp} className="space-y-4 max-w-lg">
                  <div>
                    <label className="label">Experience name</label>
                    <input value={expForm.name} onChange={e => setExpForm(p => ({ ...p, name: e.target.value }))} className="input" placeholder="Dawn Jungle Trek" required />
                  </div>
                  <div>
                    <label className="label">Description</label>
                    <textarea value={expForm.description} onChange={e => setExpForm(p => ({ ...p, description: e.target.value }))} className="input resize-none" rows={3} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">Category</label>
                      <select value={expForm.category} onChange={e => setExpForm(p => ({ ...p, category: e.target.value }))} className="input">
                        {['outdoor', 'indoor', 'cultural', 'wellness', 'adventure'].map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label">Duration (hours)</label>
                      <input type="number" step="0.5" value={expForm.duration_hours}
                        onChange={e => setExpForm(p => ({ ...p, duration_hours: e.target.value }))} className="input" placeholder="3" required />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">Price per person (₹)</label>
                      <input type="number" value={expForm.base_price} onChange={e => setExpForm(p => ({ ...p, base_price: e.target.value }))} className="input" placeholder="800" required />
                    </div>
                    <div>
                      <label className="label">Max participants</label>
                      <input type="number" value={expForm.max_participants}
                        onChange={e => setExpForm(p => ({ ...p, max_participants: Number(e.target.value) }))} className="input" />
                    </div>
                  </div>
                  <button type="submit" className="btn-primary">Create Experience</button>
                </form>
              </div>
            )}

          </main>
        </div>
      </div>
    </div>
  );
}
