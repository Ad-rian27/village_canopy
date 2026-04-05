'use client';
import Image from 'next/image';
import Link from 'next/link';
import { Clock, Users } from 'lucide-react';
import { Experience } from '@/types';
import { useCurrencyStore } from '@/lib/currencyStore';

const CATEGORY_COLORS: Record<string, string> = {
  outdoor:   'bg-forest-100 text-forest-700',
  indoor:    'bg-sky-100 text-sky-700',
  cultural:  'bg-purple-100 text-purple-700',
  wellness:  'bg-pink-100 text-pink-700',
  adventure: 'bg-orange-100 text-orange-700',
};

export default function ExperienceCard({ exp }: { exp: Experience }) {
  const convert = useCurrencyStore(s => s.convert);
  const image = exp.images?.[0] || 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800';

  return (
    <div className="card group hover:shadow-md transition-all duration-300">
      <div className="relative h-48 overflow-hidden">
        <Image
          src={image}
          alt={exp.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div className="absolute top-3 left-3">
          <span className={`badge capitalize ${CATEGORY_COLORS[exp.category] || 'bg-stone-100 text-stone-700'}`}>
            {exp.category}
          </span>
        </div>
      </div>

      <div className="p-5">
        <h3 className="font-serif text-lg font-semibold text-stone-800 mb-1">{exp.name}</h3>
        <p className="text-stone-500 text-sm line-clamp-2 mb-4">{exp.description}</p>

        <div className="flex items-center gap-4 text-sm text-stone-500 mb-4">
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" /> {exp.duration_hours}h
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="w-4 h-4" /> Max {exp.max_participants}
          </span>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-stone-100">
          <div>
            <span className="text-lg font-bold text-forest-700">{convert(exp.base_price)}</span>
            <span className="text-stone-400 text-sm"> / person</span>
          </div>
          <Link href={`/booking?type=experience&id=${exp.id}`} className="btn-primary py-2 text-sm">
            Book
          </Link>
        </div>
      </div>
    </div>
  );
}
