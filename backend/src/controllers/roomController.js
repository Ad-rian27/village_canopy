const supabase = require('../config/supabase');
const { getRecommendations } = require('../services/recommendationService');

exports.getRooms = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('rooms')
      .select('*')
      .eq('is_active', true)
      .order('base_price', { ascending: true });
    if (error) throw error;
    res.json({ rooms: data });
  } catch {
    res.status(500).json({ error: 'Failed to fetch rooms' });
  }
};

exports.getRoomById = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('rooms').select('*').eq('id', req.params.id).single();
    if (error || !data) return res.status(404).json({ error: 'Room not found' });
    res.json({ room: data });
  } catch {
    res.status(500).json({ error: 'Failed to fetch room' });
  }
};

exports.checkAvailability = async (req, res) => {
  const { room_id, check_in, check_out } = req.query;
  if (!room_id || !check_in || !check_out) {
    return res.status(400).json({ error: 'room_id, check_in and check_out are required' });
  }

  try {
    // Get all dates between check_in and check_out
    const start = new Date(check_in);
    const end = new Date(check_out);
    const dates = [];
    for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
      dates.push(d.toISOString().split('T')[0]);
    }

    // Check if any of these dates are blocked or already booked
    const { data: blocked } = await supabase
      .from('room_availability')
      .select('date')
      .eq('room_id', room_id)
      .in('date', dates)
      .eq('is_blocked', true);

    const { data: booked } = await supabase
      .from('bookings')
      .select('check_in, check_out')
      .eq('room_id', room_id)
      .in('status', ['confirmed', 'pending'])
      .or(`check_in.lte.${check_out},check_out.gte.${check_in}`);

    const isAvailable = (!blocked || blocked.length === 0) && (!booked || booked.length === 0);
    res.json({ available: isAvailable, blocked_dates: blocked });
  } catch {
    res.status(500).json({ error: 'Availability check failed' });
  }
};

exports.getRecommendedRooms = async (req, res) => {
  const { guests, nights, country, check_in } = req.query;
  try {
    const result = await getRecommendations({
      guests: parseInt(guests) || 2,
      nights: parseInt(nights) || 1,
      country: country || 'IN',
      checkIn: check_in,
    });
    res.json(result);
  } catch {
    res.status(500).json({ error: 'Failed to get recommendations' });
  }
};
