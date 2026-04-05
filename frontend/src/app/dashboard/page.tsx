'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { bookingsApi } from '@/lib/api';
import { useAuthStore } from '@/lib/authStore';
import { useCurrencyStore } from '@/lib/currencyStore';
import { Booking } from '@/types';
import { CalendarDays, MapPin, Users, XCircle, Loader2, LogIn } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

const STATUS_STYLES: Record<string, string> = {
  pending:   'bg-amber-100 text-amber-700',
  confirmed: 'bg-forest-100 text-forest-700',
  cancelled: 'bg-red-100 text-red-600',
  completed: 'bg-stone-100 text-stone-600',
};

const PAYMENT_STYLES: Record<string, string> = {
  unpaid:   'bg-orange-100 text-orange-700',
  paid:     'bg-green-100 text-green-700',
  refunded: 'bg-sky-100 text-sky-700',
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, isLoading } = useAuthStore();
  const convert = useCurrencyStore(s => s.convert);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');

  useEffect(() => {
    if (!isLoading && !user) router.push('/auth/login?redirect=/dashboard');
  }, [user, isLoading]);

  useEffect(() => {
    if (!user) return;
    bookingsApi.getAll()
      .then(r => setBookings(r.data.bookings))
      .finally(() => setLoading(false));
  }, [user]);

  const handleCancel = async (id: string) => {
    if (!confirm('Cancel this booking?')) return;
    setCancelling(id);
    try {
      await bookingsApi.cancel(id);
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'cancelled' } : b));
      toast.success('Booking cancelled');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Cancellation failed');
    } finally {
      setCancelling(null);
    }
  };

  const now = new Date();
  const upcoming = bookings.filter(b => b.status !== 'cancelled' && b.status !== 'completed' &&
    (!b.check_in || new Date(b.check_in) >= now));
  const past = bookings.filter(b => b.status === 'completed' || b.status === 'cancelled' ||
    (b.check_out && new Date(b.check_out) < now));
  const displayed = activeTab === 'upcoming' ? upcoming : past;

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-forest-500" />
    </div>
  );

  if (!user) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <LogIn className="w-12 h-12 text-stone-300 mx-auto mb-3" />
        <p className="text-stone-500">Please log in to view your bookings</p>
        <Link href="/auth/login" className="btn-primary mt-4 inline-block">Login</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-50 py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-bold text-stone-800">
            Welcome, {user.full_name?.split(' ')[0]} 🌿
          </h1>
          <p className="text-stone-500 mt-1">Manage your bookings and upcoming stays</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total bookings', value: bookings.length },
            { label: 'Upcoming', value: upcoming.length },
            { label: 'Completed', value: bookings.filter(b => b.status === 'completed').length },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl p-5 shadow-sm text-center">
              <p className="font-serif text-3xl font-bold text-forest-700">{s.value}</p>
              <p className="text-sm text-stone-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {(['upcoming', 'past'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-full text-sm font-medium capitalize transition-all ${
                activeTab === tab ? 'bg-forest-600 text-white' : 'bg-white text-stone-600 hover:bg-stone-100 shadow-sm'
              }`}>{tab}</button>
          ))}
        </div>

        {/* Bookings list */}
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-forest-400" /></div>
        ) : displayed.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
            <CalendarDays className="w-12 h-12 text-stone-200 mx-auto mb-3" />
            <p className="text-stone-400 mb-6">
              {activeTab === 'upcoming' ? 'No upcoming bookings yet.' : 'No past bookings.'}
            </p>
            <Link href="/rooms" className="btn-primary">Explore Rooms</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {displayed.map(b => {
              const title = b.rooms?.name || b.experience_slots?.experiences?.name || 'Booking';
              const subtitle = b.booking_type === 'room'
                ? `${b.rooms?.type || ''} room`
                : `Experience · ${b.experience_slots?.slot_date || ''}`;
              return (
                <div key={b.id} className="bg-white rounded-2xl shadow-sm p-6 flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
                      <div>
                        <h3 className="font-semibold text-stone-800 text-lg">{title}</h3>
                        <p className="text-stone-400 text-sm capitalize">{subtitle}</p>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        <span className={`badge ${STATUS_STYLES[b.status]}`}>{b.status}</span>
                        <span className={`badge ${PAYMENT_STYLES[b.payment_status]}`}>{b.payment_status}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 text-sm text-stone-500">
                      {b.check_in && (
                        <span className="flex items-center gap-1.5">
                          <CalendarDays className="w-4 h-4" />
                          {new Date(b.check_in).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                          {b.check_out && ` → ${new Date(b.check_out).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}
                        </span>
                      )}
                      <span className="flex items-center gap-1.5">
                        <Users className="w-4 h-4" /> {b.guests} guest{b.guests > 1 ? 's' : ''}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4" /> Village Canopy, Wayanad
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end justify-between gap-3 sm:min-w-[140px]">
                    <p className="font-bold text-xl text-forest-700">{convert(b.final_amount)}</p>
                    {(b.status === 'pending' || b.status === 'confirmed') && (
                      <button onClick={() => handleCancel(b.id)}
                        disabled={cancelling === b.id}
                        className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-700 font-medium transition-colors disabled:opacity-50">
                        {cancelling === b.id
                          ? <Loader2 className="w-4 h-4 animate-spin" />
                          : <XCircle className="w-4 h-4" />}
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Quick links */}
        <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            { label: 'Browse Rooms', href: '/rooms', color: 'bg-forest-50 text-forest-700 hover:bg-forest-100' },
            { label: 'View Experiences', href: '/experiences', color: 'bg-earth-50 text-earth-700 hover:bg-earth-100' },
            { label: 'Travel Guide', href: '/travel', color: 'bg-sky-50 text-sky-700 hover:bg-sky-100' },
          ].map(l => (
            <Link key={l.href} href={l.href}
              className={`${l.color} rounded-2xl p-5 text-sm font-medium text-center transition-colors`}>
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
