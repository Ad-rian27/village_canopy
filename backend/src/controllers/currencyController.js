const supabase = require('../config/supabase');
const axios = require('axios');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 86400 }); // Cache 24 hours

exports.getCurrencies = async (req, res) => {
  try {
    const { data, error } = await supabase.from('currencies').select('*').order('code');
    if (error) throw error;
    res.json({ currencies: data });
  } catch {
    res.status(500).json({ error: 'Failed to fetch currencies' });
  }
};

exports.getRates = async (req, res) => {
  const cacheKey = 'exchange_rates';
  const cached = cache.get(cacheKey);
  if (cached) return res.json({ rates: cached, cached: true });

  try {
    let rates = {};

    if (process.env.EXCHANGE_RATE_API_KEY) {
      const response = await axios.get(
        `https://v6.exchangerate-api.com/v6/${process.env.EXCHANGE_RATE_API_KEY}/latest/INR`
      );
      rates = response.data.conversion_rates;
    } else {
      // Fallback static rates (update daily in production without API key)
      rates = { USD: 0.012, EUR: 0.011, GBP: 0.0095, AED: 0.044, SGD: 0.016, AUD: 0.018, INR: 1 };
    }

    // Update DB rates
    const updates = Object.entries(rates).map(([code, rate]) =>
      supabase.from('currencies').update({ exchange_rate: rate, last_updated: new Date() }).eq('code', code)
    );
    await Promise.allSettled(updates);

    cache.set(cacheKey, rates);
    res.json({ rates, cached: false });
  } catch {
    // Return DB rates as fallback
    const { data } = await supabase.from('currencies').select('code, exchange_rate');
    const fallback = Object.fromEntries((data || []).map(c => [c.code, c.exchange_rate]));
    res.json({ rates: fallback, cached: false, fallback: true });
  }
};

exports.convert = async (req, res) => {
  const { amount, from = 'INR', to } = req.query;
  if (!amount || !to) return res.status(400).json({ error: 'amount and to currency required' });

  try {
    const { data: fromRate } = await supabase.from('currencies').select('exchange_rate').eq('code', from).single();
    const { data: toRate } = await supabase.from('currencies').select('exchange_rate, symbol').eq('code', to).single();
    if (!fromRate || !toRate) return res.status(404).json({ error: 'Currency not supported' });

    const inINR = parseFloat(amount) / fromRate.exchange_rate;
    const converted = +(inINR * toRate.exchange_rate).toFixed(2);
    res.json({ original: parseFloat(amount), from, to, converted, symbol: toRate.symbol });
  } catch {
    res.status(500).json({ error: 'Conversion failed' });
  }
};
