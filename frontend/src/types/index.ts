export interface User {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  country?: string;
  role: 'guest' | 'admin' | 'guide';
}

export interface Room {
  id: string;
  name: string;
  description: string;
  type: 'standard' | 'deluxe' | 'family' | 'suite';
  max_guests: number;
  base_price: number;
  images: string[];
  amenities: string[];
  is_active: boolean;
}

export interface Experience {
  id: string;
  name: string;
  description: string;
  category: 'outdoor' | 'indoor' | 'cultural' | 'wellness' | 'adventure';
  duration_hours: number;
  base_price: number;
  max_participants: number;
  images: string[];
  is_active: boolean;
}

export interface ExperienceSlot {
  id: string;
  experience_id: string;
  slot_date: string;
  start_time: string;
  capacity: number;
  booked_count: number;
  guide_id?: string;
}

export interface Booking {
  id: string;
  user_id: string;
  booking_type: 'room' | 'experience';
  room_id?: string;
  experience_slot_id?: string;
  check_in?: string;
  check_out?: string;
  guests: number;
  base_amount: number;
  final_amount: number;
  season_factor: number;
  weekend_factor: number;
  currency_display: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  payment_status: 'unpaid' | 'paid' | 'refunded';
  notes?: string;
  created_at: string;
  rooms?: Room;
  experience_slots?: ExperienceSlot & { experiences: Experience };
}

export interface MealPreference {
  meal_date: string;
  meal_type: 'breakfast' | 'lunch' | 'dinner';
  preference: 'veg' | 'non-veg' | 'vegan' | 'jain';
  special_requests?: string;
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  exchange_rate: number;
}

export interface PricingResult {
  basePrice: number;
  nights: number;
  seasonFactor: number;
  weekendFactor: number;
  finalAmount: number;
}

export interface TravelHub {
  id: string;
  name: string;
  hub_type: 'airport' | 'railway' | 'bus';
  city: string;
  distance_km: number;
  duration_minutes: number;
  notes: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}
