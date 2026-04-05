const supabase = require('../config/supabase');

/**
 * Calculates final price using:
 * Final Price = Base Price × Season Factor × Weekend Factor
 */
async function calculatePrice(basePrice, checkIn, checkOut) {
  const checkInDate = new Date(checkIn);
  const month = checkInDate.getMonth() + 1;

  // Fetch season factor from DB
  const { data: seasons } = await supabase
    .from('pricing_seasons')
    .select('*');

  let seasonFactor = 1.0;
  if (seasons) {
    for (const season of seasons) {
      const { start_month, end_month, factor } = season;
      // Handle seasons that wrap across year boundary (e.g. Oct–Feb)
      if (start_month <= end_month) {
        if (month >= start_month && month <= end_month) {
          seasonFactor = factor;
          break;
        }
      } else {
        if (month >= start_month || month <= end_month) {
          seasonFactor = factor;
          break;
        }
      }
    }
  }

  // Weekend factor: check if check-in falls on Friday or Saturday
  const dayOfWeek = checkInDate.getDay();
  const weekendFactor = (dayOfWeek === 5 || dayOfWeek === 6) ? 1.1 : 1.0;

  // Number of nights
  const nights = checkOut
    ? Math.max(1, Math.round((new Date(checkOut) - checkInDate) / (1000 * 60 * 60 * 24)))
    : 1;

  const finalPrice = +(basePrice * seasonFactor * weekendFactor * nights).toFixed(2);

  return {
    basePrice,
    nights,
    seasonFactor,
    weekendFactor,
    finalAmount: finalPrice,
  };
}

module.exports = { calculatePrice };
