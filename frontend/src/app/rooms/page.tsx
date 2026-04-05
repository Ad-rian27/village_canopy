'use client';
import { useState, useEffect } from 'react';
import { roomsApi } from '@/lib/api';
import RoomCard from '@/components/RoomCard';
import { Room } from '@/types';
import { SlidersHorizontal } from 'lucide-react';

const TYPES = ['all', 'standard', 'deluxe', 'family', 'suite'];

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [filtered, setFiltered] = useState<Room[]>([]);
  const [activeType, setActiveType] = useState('all');
  const [maxGuests, setMaxGuests] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    roomsApi.getAll().then(r => {
      setRooms(r.data.rooms);
      setFiltered(r.data.rooms);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let list = rooms;
    if (activeType !== 'all') list = list.filter(r => r.type === activeType);
    if (maxGuests > 0) list = list.filter(r => r.max_guests >= maxGuests);
    setFiltered(list);
  }, [activeType, maxGuests, rooms]);

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Hero */}
      <div className="bg-forest-800 text-white py-16 text-center">
        <h1 className="font-serif text-4xl md:text-5xl font-bold mb-3">Our Rooms</h1>
        <p className="text-forest-200 max-w-xl mx-auto">
          Each room designed to bring you closer to the forest, with modern comforts and Kerala-inspired design.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white border-b border-stone-100 sticky top-16 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap gap-3 items-center">
          <SlidersHorizontal className="w-4 h-4 text-stone-400" />
          <div className="flex gap-2 flex-wrap">
            {TYPES.map(t => (
              <button key={t} onClick={() => setActiveType(t)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-all ${
                  activeType === t
                    ? 'bg-forest-600 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}>{t}</button>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-2 text-sm text-stone-600">
            <span>Min guests:</span>
            <select value={maxGuests} onChange={e => setMaxGuests(Number(e.target.value))}
              className="border border-stone-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-forest-400">
              <option value={0}>Any</option>
              <option value={2}>2+</option>
              <option value={3}>3+</option>
              <option value={4}>4+</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1,2,3].map(i => (
              <div key={i} className="card animate-pulse">
                <div className="h-52 bg-stone-200" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-stone-200 rounded w-3/4" />
                  <div className="h-4 bg-stone-100 rounded w-full" />
                  <div className="h-4 bg-stone-100 rounded w-5/6" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filtered.map(room => <RoomCard key={room.id} room={room} />)}
          </div>
        ) : (
          <div className="text-center py-20 text-stone-400">
            <p className="text-lg">No rooms match your filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}
