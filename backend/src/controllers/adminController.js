const supabase = require('../config/supabase');

exports.getDashboardStats = async (req, res) => {
  try {
    const [bookings, users, revenue, experiences] = await Promise.all([
      supabase.from('bookings').select('status', { count: 'exact' }),
      supabase.from('users').select('id', { count: 'exact' }).eq('role', 'guest'),
      supabase.from('bookings').select('final_amount').eq('payment_status', 'paid'),
      supabase.from('experiences').select('id', { count: 'exact' }).eq('is_active', true),
    ]);

    const totalRevenue = (revenue.data || []).reduce((sum, b) => sum + (b.final_amount || 0), 0);
    const statusCounts = (bookings.data || []).reduce((acc, b) => {
      acc[b.status] = (acc[b.status] || 0) + 1;
      return acc;
    }, {});

    res.json({
      total_guests: users.count || 0,
      total_bookings: bookings.count || 0,
      total_revenue: totalRevenue,
      active_experiences: experiences.count || 0,
      booking_status: statusCounts,
    });
  } catch {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
};

exports.getAllBookings = async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  try {
    let query = supabase
      .from('bookings')
      .select(`*, users(full_name, email), rooms(name), experience_slots(slot_date, experiences(name))`)
      .order('created_at', { ascending: false })
      .range((page - 1) * limit, page * limit - 1);

    if (status) query = query.eq('status', status);
    const { data, error, count } = await query;
    if (error) throw error;
    res.json({ bookings: data, total: count, page: +page });
  } catch {
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
};

exports.updateBookingStatus = async (req, res) => {
  const { status, payment_status } = req.body;
  try {
    const update = {};
    if (status) update.status = status;
    if (payment_status) update.payment_status = payment_status;
    update.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('bookings').update(update).eq('id', req.params.id).select().single();
    if (error) throw error;
    res.json({ booking: data });
  } catch {
    res.status(500).json({ error: 'Failed to update booking' });
  }
};

exports.createRoom = async (req, res) => {
  try {
    const { data: property } = await supabase.from('properties').select('id').single();
    const { data, error } = await supabase
      .from('rooms')
      .insert({ ...req.body, property_id: property.id })
      .select().single();
    if (error) throw error;
    res.status(201).json({ room: data });
  } catch {
    res.status(500).json({ error: 'Failed to create room' });
  }
};

exports.updateRoom = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('rooms').update(req.body).eq('id', req.params.id).select().single();
    if (error) throw error;
    res.json({ room: data });
  } catch {
    res.status(500).json({ error: 'Failed to update room' });
  }
};

exports.createExperience = async (req, res) => {
  try {
    const { data: property } = await supabase.from('properties').select('id').single();
    const { data, error } = await supabase
      .from('experiences')
      .insert({ ...req.body, property_id: property.id })
      .select().single();
    if (error) throw error;
    res.status(201).json({ experience: data });
  } catch {
    res.status(500).json({ error: 'Failed to create experience' });
  }
};

exports.createSlot = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('experience_slots').insert(req.body).select().single();
    if (error) throw error;
    res.status(201).json({ slot: data });
  } catch {
    res.status(500).json({ error: 'Failed to create slot' });
  }
};

exports.assignGuide = async (req, res) => {
  const { guide_id } = req.body;
  try {
    const { data, error } = await supabase
      .from('experience_slots').update({ guide_id }).eq('id', req.params.id).select().single();
    if (error) throw error;
    res.json({ slot: data });
  } catch {
    res.status(500).json({ error: 'Failed to assign guide' });
  }
};

exports.getUpcomingMeals = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('meal_preferences')
      .select('*, bookings(check_in, check_out, users(full_name))')
      .gte('meal_date', today)
      .order('meal_date');
    if (error) throw error;
    res.json({ meals: data });
  } catch {
    res.status(500).json({ error: 'Failed to fetch meal preferences' });
  }
};
