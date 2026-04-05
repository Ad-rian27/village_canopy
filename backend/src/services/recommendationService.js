const supabase = require('../config/supabase');
const axios = require('axios');

/**
 * Rule-based recommendation engine.
 * Recommends rooms & experiences based on guest count, stay duration, weather, country.
 */
async function getRecommendations({ guests = 2, nights = 1, country = 'IN', checkIn }) {
  const { data: rooms } = await supabase
    .from('rooms')
    .select('*')
    .eq('is_active', true);

  const { data: experiences } = await supabase
    .from('experiences')
    .select('*')
    .eq('is_active', true);

  if (!rooms || !experiences) return { rooms: [], experiences: [] };

  // Room recommendation
  let recommendedRooms = rooms;
  if (guests > 3) {
    recommendedRooms = rooms.filter(r => r.type === 'family' || r.max_guests >= guests);
  } else if (guests <= 2) {
    recommendedRooms = rooms.filter(r => r.type !== 'family');
  }

  // Experience recommendation
  let recommendedExperiences = experiences;
  let weather = 'clear';

  try {
    if (process.env.OPENWEATHER_API_KEY && checkIn) {
      const res = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=Wayanad,IN&appid=${process.env.OPENWEATHER_API_KEY}`
      );
      const condition = res.data?.weather?.[0]?.main?.toLowerCase() || 'clear';
      weather = condition.includes('rain') ? 'rain' : 'clear';
    }
  } catch {
    // Weather API optional — fail silently
  }

  if (weather === 'rain') {
    recommendedExperiences = experiences.filter(e => e.category === 'indoor' || e.category === 'wellness');
  }

  // Bundle recommendation for longer stays
  const bundleRecommended = nights >= 3;

  return {
    rooms: recommendedRooms.slice(0, 3),
    experiences: recommendedExperiences.slice(0, 4),
    bundleRecommended,
    weather,
  };
}

module.exports = { getRecommendations };
