'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { roomsApi, bookingsApi, experiencesApi } from '@/lib/api';
import { useAuthStore } from '@/lib/authStore';
import { useCurrencyStore } from '@/lib/currencyStore';
import { Room, Experience, ExperienceSlot, PricingResult, MealPreference } from '@/types';
import { CalendarDays, Users, Loader2, CheckCircle2, Utensils } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner'] as const;
const PREFERENCES = ['veg', 'non-veg', 'vegan', 'jain'] as const;

function BookingForm() {
  const params = useSearchParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const convert = useCurrencyStore(s => s.convert);

  const type = params.get('type') as 'room' | 'experience';
  const id = params.get('id') || '';

  const [room, setRoom] = useState<Room | null>(null);
  const [experience, setExperience] = useState<Experience | null>(null);
  const [slots, setSlots] = useState<ExperienceSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(1);
  const [pricing, setPricing] = useState<PricingResult | null>(null);
  const [mealPrefs, setMealPrefs] = useState<Partial<MealPreference>[]>([]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!id) return;
    if (type === 'room') {
      roomsApi.getById(id).then(r => setRoom(r.data.room));
    } else {
      experiencesApi.getById(id).then(r => setExperience(r.data.experience));
      const today = new Date().toISOString().split('T')[0];
      const future = new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0];
      experiencesApi.getSlots(id, today, future).then(r => setSlots(r.data.slots));
    }
  }, [id, type]);

  useEffect(() => {
    if (type === 'room' && room && checkIn && checkOut) {
      bookingsApi.getPriceEstimate(id, checkIn, checkOut)
        .then(r => setPricing(r.data))
        .catch(() => {});
    }
  }, [checkIn, checkOut, id, type, room]);

  const handleBook = async () => {
    if (!user) return router.push(`/auth/login?redirect=/booking?type=${type}&id=${id}`);

    if (type === 'room' && (!checkIn || !checkOut)) return toast.error('Please select check-in and check-out dates');
    if (type === 'experience' && !selectedSlot) return toast.error('Please select a slot');

    setLoading(true);
    try {
      await bookingsApi.create({
        booking_type: type,
        room_id: type === 'room' ? id : undefined,
        experience_slot_id: type === 'experience' ? selectedSlot : undefined,
        check_in: checkIn || undefined,
        check_out: checkOut || undefined,
        guests,
        meal_preferences: mealPrefs.filter(m => m.meal_date && m.meal_type && m.preference),
        notes,
      });
      setSuccess(true);
      toast.success('Booking confirmed! 🌿');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) return (
    <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-sm p-10 text-center max-w-md w-full">
        <CheckCircle2 className="w-16 h-16 text-forest-500 mx-auto mb-4" />
        <h2 className="font-serif text-2xl font-bold mb-2">Booking Confirmed!</h2>
        <p className="text-stone-500 mb-8">We'll send a confirmation to your email. Payment can be completed at the property or via the dashboard.</p>
        <Link href="/dashboard" className="btn-primary">View My Bookings</Link>
      </div>
    </div>
  );

  const item = room || experience;
  if (!item) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-forest-500" />
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-50 py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-serif text-3xl font-bold mb-8">Complete Your Booking</h1>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Form */}
          <div className="lg:col-span-2 space-y-6">

            {/* Dates / Slot */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-forest-600" />
                {type === 'room' ? 'Select Dates' : 'Select Slot'}
              </h2>

              {type === 'room' ? (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Check-in</label>
                    <input type="date" value={checkIn} onChange={e => setCheckIn(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="input" />
                  </div>
                  <div>
                    <label className="label">Check-out</label>
                    <input type="date" value={checkOut} onChange={e => setCheckOut(e.target.value)}
                      min={checkIn || new Date().toISOString().split('T')[0]}
                      className="input" />
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {slots.length === 0 ? (
                    <p className="text-stone-400 text-sm">No slots available in the next 30 days.</p>
                  ) : slots.map(slot => (
                    <label key={slot.id}
                      className={`flex items-center justify-between p-4 border rounded-xl cursor-pointer transition-all ${
                        selectedSlot === slot.id ? 'border-forest-500 bg-forest-50' : 'border-stone-200 hover:border-forest-300'
                      }`}>
                      <div className="flex items-center gap-3">
                        <input type="radio" name="slot" value={slot.id} checked={selectedSlot === slot.id}
                          onChange={() => setSelectedSlot(slot.id)} className="text-forest-600" />
                        <div>
                          <p className="font-medium text-stone-800">{new Date(slot.slot_date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}</p>
                          <p className="text-sm text-stone-500">{slot.start_time} · {slot.capacity - slot.booked_count} spots left</p>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Guests */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-forest-600" /> Guests
              </h2>
              <div className="flex items-center gap-4">
                <button onClick={() => setGuests(Math.max(1, guests - 1))}
                  className="w-10 h-10 rounded-full border border-stone-200 flex items-center justify-center text-lg font-medium hover:bg-stone-50">−</button>
                <span className="text-xl font-bold w-8 text-center">{guests}</span>
                <button onClick={() => setGuests(guests + 1)}
                  className="w-10 h-10 rounded-full border border-stone-200 flex items-center justify-center text-lg font-medium hover:bg-stone-50">+</button>
                <span className="text-stone-500 text-sm ml-2">{guests === 1 ? '1 guest' : `${guests} guests`}</span>
              </div>
            </div>

            {/* Meals (room only) */}
            {type === 'room' && checkIn && checkOut && (
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                  <Utensils className="w-5 h-5 text-forest-600" /> Meal Preferences
                  <span className="text-stone-400 text-sm font-normal">(optional)</span>
                </h2>
                <button onClick={() => setMealPrefs(prev => [...prev, {}])}
                  className="btn-secondary py-2 text-sm mb-4">+ Add Meal Preference</button>
                {mealPrefs.map((m, i) => (
                  <div key={i} className="grid grid-cols-3 gap-3 mb-3 p-3 bg-stone-50 rounded-xl">
                    <input type="date" value={m.meal_date || ''} min={checkIn} max={checkOut}
                      onChange={e => { const n=[...mealPrefs]; n[i]={...n[i], meal_date: e.target.value}; setMealPrefs(n); }}
                      className="input text-sm" />
                    <select value={m.meal_type || ''} onChange={e => { const n=[...mealPrefs]; n[i]={...n[i], meal_type: e.target.value as any}; setMealPrefs(n); }}
                      className="input text-sm">
                      <option value="">Meal type</option>
                      {MEAL_TYPES.map(t => <option key={t} value={t} className="capitalize">{t}</option>)}
                    </select>
                    <select value={m.preference || ''} onChange={e => { const n=[...mealPrefs]; n[i]={...n[i], preference: e.target.value as any}; setMealPrefs(n); }}
                      className="input text-sm">
                      <option value="">Preference</option>
                      {PREFERENCES.map(p => <option key={p} value={p} className="capitalize">{p}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            )}

            {/* Notes */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <label className="label">Special requests / notes</label>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
                placeholder="Any dietary requirements, accessibility needs, or special occasions…"
                className="input resize-none" />
            </div>
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-24">
              <h2 className="font-semibold text-lg mb-4">Booking Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-stone-500">Property</span>
                  <span className="font-medium">{item.name}</span>
                </div>
                {type === 'room' && pricing && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-stone-500">Nights</span>
                      <span>{pricing.nights}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-stone-500">Base rate</span>
                      <span>{convert(pricing.basePrice)}</span>
                    </div>
                    {pricing.seasonFactor !== 1 && (
                      <div className="flex justify-between text-xs text-stone-400">
                        <span>Season factor</span>
                        <span>×{pricing.seasonFactor}</span>
                      </div>
                    )}
                    {pricing.weekendFactor !== 1 && (
                      <div className="flex justify-between text-xs text-stone-400">
                        <span>Weekend rate</span>
                        <span>×{pricing.weekendFactor}</span>
                      </div>
                    )}
                    <hr className="border-stone-100" />
                    <div className="flex justify-between font-bold text-base">
                      <span>Total</span>
                      <span className="text-forest-700">{convert(pricing.finalAmount)}</span>
                    </div>
                  </>
                )}
                {type === 'experience' && (
                  <div className="flex justify-between font-bold text-base">
                    <span>Total</span>
                    <span className="text-forest-700">{convert((experience?.base_price || 0) * guests)}</span>
                  </div>
                )}
                <p className="text-xs text-stone-400 pt-1">Payment collected at property. All prices in INR.</p>
              </div>

              <button onClick={handleBook} disabled={loading}
                className="btn-primary w-full mt-6 flex items-center justify-center gap-2">
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Confirming…</> : 'Confirm Booking'}
              </button>

              {!user && (
                <p className="text-xs text-stone-400 mt-3 text-center">
                  You'll be asked to login before confirming.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookingPage() {
  return <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-forest-500" /></div>}>
    <BookingForm />
  </Suspense>;
}
