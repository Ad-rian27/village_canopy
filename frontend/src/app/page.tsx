import Link from 'next/link';
import { ArrowRight, Leaf, Shield, Star, TreePine } from 'lucide-react';
import { roomsApi, experiencesApi } from '@/lib/api';
import RoomCard from '@/components/RoomCard';
import ExperienceCard from '@/components/ExperienceCard';

async function getData() {
  try {
    const [rooms, experiences] = await Promise.all([
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/rooms`, { next: { revalidate: 60 } }),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/experiences`, { next: { revalidate: 60 } }),
    ]);
    return {
      rooms: rooms.ok ? (await rooms.json()).rooms?.slice(0, 3) : [],
      experiences: experiences.ok ? (await experiences.json()).experiences?.slice(0, 3) : [],
    };
  } catch { return { rooms: [], experiences: [] }; }
}

const stats = [
  { label: 'Acres of forest', value: '40+' },
  { label: 'Guided experiences', value: '12' },
  { label: 'Happy guests', value: '1,200+' },
  { label: 'Avg rating', value: '4.9★' },
];

const values = [
  { icon: Leaf, title: 'Eco-friendly', desc: 'Solar-powered, zero-waste kitchen, and composting on-site.' },
  { icon: Shield, title: 'Responsible tourism', desc: 'We work directly with local communities and guides.' },
  { icon: TreePine, title: 'Deep in nature', desc: '40 acres of untouched forest, streams, and trails.' },
  { icon: Star, title: 'Highly rated', desc: 'Consistently rated 4.9/5 by our guests.' },
];

export default async function HomePage() {
  const { rooms, experiences } = await getData();

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-forest-900 via-forest-800 to-forest-700" />
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1448375240586-882707db888b?w=1600')", backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-transparent to-transparent" />

        <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-forest-100 text-sm px-4 py-2 rounded-full mb-6 border border-white/20">
            <Leaf className="w-4 h-4" /> Wayanad, Kerala — India
          </div>
          <h1 className="font-serif text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Live Under The Forest Canopy
          </h1>
          <p className="text-xl text-forest-100 mb-10 max-w-2xl mx-auto leading-relaxed">
            An intimate eco-retreat where ancient forest meets thoughtful hospitality. Wake to birdsong, explore trails, and dine on farm-fresh Kerala meals.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/rooms" className="btn-earth text-base flex items-center justify-center gap-2">
              Explore Rooms <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/experiences" className="btn-secondary border-white text-white hover:bg-white/10 text-base">
              View Experiences
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b border-stone-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map(s => (
              <div key={s.label} className="text-center">
                <p className="font-serif text-3xl font-bold text-forest-700">{s.value}</p>
                <p className="text-sm text-stone-500 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Rooms */}
      {rooms.length > 0 && (
        <section className="py-20 bg-stone-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-forest-600 font-medium text-sm mb-2 uppercase tracking-wide">Stay with us</p>
                <h2 className="section-title">Our Rooms</h2>
              </div>
              <Link href="/rooms" className="hidden md:flex items-center gap-2 text-forest-600 font-medium hover:text-forest-700">
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {rooms.map((room: any) => <RoomCard key={room.id} room={room} />)}
            </div>
            <div className="mt-8 text-center md:hidden">
              <Link href="/rooms" className="btn-secondary">View all rooms</Link>
            </div>
          </div>
        </section>
      )}

      {/* Experiences */}
      {experiences.length > 0 && (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-forest-600 font-medium text-sm mb-2 uppercase tracking-wide">Things to do</p>
                <h2 className="section-title">Experiences</h2>
              </div>
              <Link href="/experiences" className="hidden md:flex items-center gap-2 text-forest-600 font-medium hover:text-forest-700">
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {experiences.map((exp: any) => <ExperienceCard key={exp.id} exp={exp} />)}
            </div>
          </div>
        </section>
      )}

      {/* Values */}
      <section className="py-20 bg-forest-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="section-title">Why Village Canopy</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {values.map(v => (
              <div key={v.title} className="text-center p-6">
                <div className="w-12 h-12 bg-forest-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <v.icon className="w-6 h-6 text-forest-600" />
                </div>
                <h3 className="font-semibold text-stone-800 mb-2">{v.title}</h3>
                <p className="text-sm text-stone-500 leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-forest-800 text-white text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="font-serif text-4xl font-bold mb-4">Ready for Your Forest Escape?</h2>
          <p className="text-forest-200 mb-8">Limited rooms available. Best experienced Oct – Feb.</p>
          <Link href="/rooms" className="btn-earth text-base inline-flex items-center gap-2">
            Book Your Stay <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
