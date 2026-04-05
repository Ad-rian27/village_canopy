'use client';
import Image from 'next/image';
import Link from 'next/link';
import { Users, Star } from 'lucide-react';
import { Room } from '@/types';
import { useCurrencyStore } from '@/lib/currencyStore';

const TYPE_LABELS: Record<string, string> = {
  standard: 'Standard',
  deluxe: 'Deluxe',
  family: 'Family',
  suite: 'Suite',
};

const TYPE_COLORS: Record<string, string> = {
  standard: 'bg-stone-100 text-stone-700',
  deluxe: 'bg-forest-100 text-forest-700',
  family: 'bg-earth-100 text-earth-700',
  suite: 'bg-amber-100 text-amber-700',
};

export default function RoomCard({ room }: { room: Room }) {
  const convert = useCurrencyStore(s => s.convert);
  const image = room.images?.[0] || 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800';

  return (
    <div className="card group hover:shadow-md transition-all duration-300">
      <div className="relative h-52 overflow-hidden">
        <Image
          src={image}
          alt={room.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div className="absolute top-3 left-3">
          <span className={`badge ${TYPE_COLORS[room.type]}`}>{TYPE_LABELS[room.type]}</span>
        </div>
      </div>

      <div className="p-5">
        <h3 className="font-serif text-xl font-semibold text-stone-800 mb-1">{room.name}</h3>
        <p className="text-stone-500 text-sm line-clamp-2 mb-4">{room.description}</p>

        <div className="flex items-center gap-3 text-sm text-stone-500 mb-4">
          <span className="flex items-center gap-1">
            <Users className="w-4 h-4" /> Up to {room.max_guests} guests
          </span>
          <span className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" /> 4.8
          </span>
        </div>

        {room.amenities?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {room.amenities.slice(0, 3).map(a => (
              <span key={a} className="badge bg-stone-50 text-stone-600 border border-stone-100">{a}</span>
            ))}
            {room.amenities.length > 3 && (
              <span className="badge bg-stone-50 text-stone-400">+{room.amenities.length - 3}</span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-stone-100">
          <div>
            <span className="text-xl font-bold text-forest-700">{convert(room.base_price)}</span>
            <span className="text-stone-400 text-sm"> / night</span>
          </div>
          <Link href={`/booking?type=room&id=${room.id}`} className="btn-primary py-2 text-sm">
            Book now
          </Link>
        </div>
      </div>
    </div>
  );
}
