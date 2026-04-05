'use client';
import { useState } from 'react';
import { travelApi } from '@/lib/api';
import { MapPin, Plane, Train, Bus, Navigation, Clock, Loader2 } from 'lucide-react';

const HUB_ICONS: Record<string, any> = { airport: Plane, railway: Train, bus: Bus };

export default function TravelPage() {
  const [origin, setOrigin] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const search = async () => {
    if (!origin.trim()) return;
    setLoading(true);
    try {
      const r = await travelApi.getOptions(origin);
      setResult(r.data);
    } catch {
      setResult({ error: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Hero */}
      <div className="bg-forest-800 text-white py-16 text-center">
        <h1 className="font-serif text-4xl md:text-5xl font-bold mb-3">How to Get Here</h1>
        <p className="text-forest-200 max-w-xl mx-auto">
          Village Canopy, Wayanad, Kerala. Enter your city or airport to get personalised travel directions.
        </p>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {/* Search */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">
          <label className="label text-base">Your starting location</label>
          <div className="flex gap-3">
            <input
              value={origin}
              onChange={e => setOrigin(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && search()}
              placeholder="e.g. Bangalore, Chennai, Dubai…"
              className="input flex-1"
            />
            <button onClick={search} disabled={loading || !origin.trim()} className="btn-primary px-8">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Navigation className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Results */}
        {result && !result.error && (
          <div className="space-y-6 animate-fade-in">

            {/* Destination pin */}
            <div className="bg-forest-50 border border-forest-200 rounded-2xl p-5 flex items-start gap-3">
              <MapPin className="w-5 h-5 text-forest-600 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold text-forest-800">Village Canopy</p>
                <p className="text-sm text-forest-600">Wayanad, Kerala — 673579, India</p>
                {result.route && (
                  <p className="text-sm text-forest-700 mt-1 font-medium">
                    {result.route.distance} · approx. {result.route.duration} from {origin}
                  </p>
                )}
              </div>
            </div>

            {/* Route steps */}
            {result.route?.steps?.length > 0 && (
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h2 className="font-semibold text-lg mb-4">Driving Directions</h2>
                <ol className="space-y-3">
                  {result.route.steps.map((step: string, i: number) => (
                    <li key={i} className="flex gap-3 text-sm text-stone-600">
                      <span className="w-6 h-6 bg-forest-100 text-forest-700 rounded-full text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">{i+1}</span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Nearest hubs */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="font-semibold text-lg mb-4">Nearest Transport Hubs</h2>
              <div className="space-y-4">
                {result.nearest_hubs?.map((hub: any) => {
                  const Icon = HUB_ICONS[hub.hub_type] || Bus;
                  return (
                    <div key={hub.id} className="flex items-start gap-4 p-4 bg-stone-50 rounded-xl">
                      <div className="w-10 h-10 bg-earth-100 rounded-xl flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5 text-earth-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-stone-800">{hub.name}</p>
                        <p className="text-sm text-stone-500">{hub.city}</p>
                        <p className="text-xs text-stone-400 mt-0.5">{hub.notes}</p>
                      </div>
                      <div className="text-right text-sm">
                        <p className="font-medium text-stone-700">{hub.distance_km} km</p>
                        <p className="text-stone-400 flex items-center gap-1 justify-end">
                          <Clock className="w-3 h-3" /> {hub.duration_minutes} min
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Uber estimate */}
            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="font-semibold text-lg mb-4">Taxi / Cab Estimate</h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-stone-50 rounded-xl">
                  <p className="text-sm text-stone-500 mb-1">Economy (hatchback)</p>
                  <p className="font-bold text-stone-800">{result.uber_estimate?.economy}</p>
                </div>
                <div className="p-4 bg-stone-50 rounded-xl">
                  <p className="text-sm text-stone-500 mb-1">Comfort (sedan)</p>
                  <p className="font-bold text-stone-800">{result.uber_estimate?.comfort}</p>
                </div>
              </div>
              <p className="text-xs text-stone-400 mt-3">Estimates from Calicut Airport. Actual fares may vary.</p>
            </div>

            {/* Tips */}
            <div className="bg-earth-50 border border-earth-200 rounded-2xl p-6">
              <h2 className="font-semibold text-lg text-earth-800 mb-3">Travel Tips</h2>
              <ul className="space-y-2">
                {result.tips?.map((tip: string, i: number) => (
                  <li key={i} className="flex gap-2 text-sm text-earth-700">
                    <span className="text-earth-500 mt-0.5">🌿</span> {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Static fallback hubs before search */}
        {!result && (
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="font-semibold text-lg mb-4">Nearest Transport Hubs</h2>
            <div className="space-y-3 text-sm text-stone-600">
              <p className="flex gap-2"><Plane className="w-4 h-4 text-forest-500 shrink-0 mt-0.5" /> <span><strong>Calicut International Airport</strong> — 95 km (approx. 2.5 hrs)</span></p>
              <p className="flex gap-2"><Train className="w-4 h-4 text-forest-500 shrink-0 mt-0.5" /> <span><strong>Kalpetta Railway Station</strong> — 12 km (25 min)</span></p>
              <p className="flex gap-2"><Bus className="w-4 h-4 text-forest-500 shrink-0 mt-0.5" /> <span><strong>Mananthavady Bus Stand</strong> — 18 km (35 min)</span></p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
