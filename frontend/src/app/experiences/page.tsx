'use client';
import { useState, useEffect } from 'react';
import { experiencesApi } from '@/lib/api';
import ExperienceCard from '@/components/ExperienceCard';
import { Experience } from '@/types';

const CATEGORIES = ['all', 'outdoor', 'indoor', 'cultural', 'wellness', 'adventure'];

export default function ExperiencesPage() {
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [filtered, setFiltered] = useState<Experience[]>([]);
  const [active, setActive] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    experiencesApi.getAll().then(r => {
      setExperiences(r.data.experiences);
      setFiltered(r.data.experiences);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setFiltered(active === 'all' ? experiences : experiences.filter(e => e.category === active));
  }, [active, experiences]);

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="bg-forest-800 text-white py-16 text-center">
        <h1 className="font-serif text-4xl md:text-5xl font-bold mb-3">Experiences</h1>
        <p className="text-forest-200 max-w-xl mx-auto">
          From dawn jungle treks to village cooking sessions — curated experiences for every kind of explorer.
        </p>
      </div>

      {/* Category tabs */}
      <div className="bg-white border-b border-stone-100 sticky top-16 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex gap-2 overflow-x-auto">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setActive(c)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize whitespace-nowrap transition-all ${
                active === c ? 'bg-forest-600 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}>{c}</button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="card animate-pulse">
                <div className="h-48 bg-stone-200" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-stone-200 rounded w-3/4" />
                  <div className="h-4 bg-stone-100 rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filtered.map(exp => <ExperienceCard key={exp.id} exp={exp} />)}
          </div>
        ) : (
          <div className="text-center py-20 text-stone-400">
            <p className="text-lg">No experiences in this category yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
