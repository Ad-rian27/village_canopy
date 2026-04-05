const supabase = require('../config/supabase');
const { getRecommendations } = require('../services/travelRecommendationService');

// GET /api/travel/recommendations?origin=Delhi&guests=2
exports.getRecommendations = async (req, res) => {
  const { origin, guests } = req.query;
  if (!origin) return res.status(400).json({ error: 'origin is required' });

  try {
    const result = await getRecommendations(origin, parseInt(guests) || 1);
    res.json(result);
  } catch (err) {
    console.error('Travel recommendation error:', err.message);
    res.status(500).json({ error: 'Could not generate travel recommendations' });
  }
};

// GET /api/travel/hubs
exports.getHubs = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('travel_points')
      .select('*')
      .order('distance_km', { ascending: true });
    if (error) throw error;
    res.json({ hubs: data });
  } catch {
    res.status(500).json({ error: 'Failed to fetch travel hubs' });
  }
};