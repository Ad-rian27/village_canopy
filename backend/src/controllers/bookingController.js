const supabase = require('../config/supabase');
const { calculatePrice } = require('../services/pricingService');

exports.createBooking = async (req, res) => {
  const { booking_type, room_id, experience_slot_id, check_in, check_out, guests, meal_preferences, notes } = req.body;

  if (!booking_type) return res.status(400).json({ error: 'booking_type is required' });

  try {
    let basePrice = 0;
    let pricing = {};

    if (booking_type === 'room') {
      if (!room_id || !check_in || !check_out) {
        return res.status(400).json({ error: 'room_id, check_in, check_out required for room booking' });
      }
      const { data: room } = await supabase.from('rooms').select('base_price').eq('id', room_id).single();
      if (!room) return res.status(404).json({ error: 'Room not found' });
      basePrice = room.base_price;
      pricing = await calculatePrice(basePrice, check_in, check_out);
    }

    if (booking_type === 'experience') {
      if (!experience_slot_id) return res.status(400).json({ error: 'experience_slot_id required' });
      const { data: slot } = await supabase
        .from('experience_slots')
        .select('*, experiences(base_price, name, max_participants)')
        .eq('id', experience_slot_id)
        .single();
      if (!slot) return res.status(404).json({ error: 'Experience slot not found' });
      if (slot.booked_count >= slot.capacity) return res.status(409).json({ error: 'Slot is fully booked' });
      basePrice = slot.experiences.base_price;
      pricing = { basePrice, nights: 1, seasonFactor: 1, weekendFactor: 1, finalAmount: basePrice * (guests || 1) };
    }

    const { data: booking, error } = await supabase
      .from('bookings')
      .insert({
        user_id: req.user.id,
        booking_type,
        room_id: room_id || null,
        experience_slot_id: experience_slot_id || null,
        check_in,
        check_out,
        guests: guests || 1,
        base_amount: pricing.basePrice,
        season_factor: pricing.seasonFactor,
        weekend_factor: pricing.weekendFactor,
        final_amount: pricing.finalAmount,
        status: 'pending',
        notes,
      })
      .select()
      .single();

    if (error) throw error;

    // Save meal preferences if provided
    if (meal_preferences && meal_preferences.length > 0) {
      const mealRows = meal_preferences.map(m => ({ ...m, booking_id: booking.id }));
      await supabase.from('meal_preferences').insert(mealRows);
    }

    // Reduce slot capacity for experience bookings
    if (booking_type === 'experience' && experience_slot_id) {
      await supabase.rpc('increment_slot_count', { slot_id: experience_slot_id });
    }

    res.status(201).json({ booking, pricing });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Booking creation failed' });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select(`*, rooms(name, type, images), experience_slots(slot_date, start_time, experiences(name))`)
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ bookings: data });
  } catch {
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
};

exports.getBookingById = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('bookings')
      .select(`*, rooms(*), experience_slots(*, experiences(*)), meal_preferences(*)`)
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .single();
    if (error || !data) return res.status(404).json({ error: 'Booking not found' });
    res.json({ booking: data });
  } catch {
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const { data: booking } = await supabase
      .from('bookings').select('status, user_id').eq('id', req.params.id).single();
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.user_id !== req.user.id) return res.status(403).json({ error: 'Not your booking' });
    if (booking.status === 'cancelled') return res.status(400).json({ error: 'Already cancelled' });

    const { data, error } = await supabase
      .from('bookings').update({ status: 'cancelled' }).eq('id', req.params.id).select().single();
    if (error) throw error;
    res.json({ booking: data });
  } catch {
    res.status(500).json({ error: 'Cancellation failed' });
  }
};

exports.getPriceEstimate = async (req, res) => {
  const { room_id, check_in, check_out } = req.query;
  if (!room_id || !check_in || !check_out) {
    return res.status(400).json({ error: 'room_id, check_in, check_out required' });
  }
  try {
    const { data: room } = await supabase.from('rooms').select('base_price').eq('id', room_id).single();
    if (!room) return res.status(404).json({ error: 'Room not found' });
    const pricing = await calculatePrice(room.base_price, check_in, check_out);
    res.json(pricing);
  } catch {
    res.status(500).json({ error: 'Price estimation failed' });
  }
};
