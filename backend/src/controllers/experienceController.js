const supabase = require('../config/supabase');

exports.getExperiences = async (req, res) => {
  try {
    const query = supabase.from('experiences').select('*').eq('is_active', true);
    if (req.query.category) query.eq('category', req.query.category);
    const { data, error } = await query.order('base_price', { ascending: true });
    if (error) throw error;
    res.json({ experiences: data });
  } catch {
    res.status(500).json({ error: 'Failed to fetch experiences' });
  }
};

exports.getExperienceById = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('experiences').select('*').eq('id', req.params.id).single();
    if (error || !data) return res.status(404).json({ error: 'Experience not found' });
    res.json({ experience: data });
  } catch {
    res.status(500).json({ error: 'Failed to fetch experience' });
  }
};

exports.getSlots = async (req, res) => {
  const { experience_id, from_date, to_date } = req.query;
  if (!experience_id) return res.status(400).json({ error: 'experience_id required' });

  try {
    let query = supabase
      .from('experience_slots')
      .select('*, guides:guide_id(user_id, specialities, users(full_name))')
      .eq('experience_id', experience_id)
      .gt('capacity', supabase.raw('booked_count'));

    if (from_date) query = query.gte('slot_date', from_date);
    if (to_date) query = query.lte('slot_date', to_date);

    const { data, error } = await query.order('slot_date', { ascending: true });
    if (error) throw error;
    res.json({ slots: data });
  } catch {
    res.status(500).json({ error: 'Failed to fetch slots' });
  }
};
