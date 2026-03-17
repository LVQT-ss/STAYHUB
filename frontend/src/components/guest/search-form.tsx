"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Calendar, Users } from "lucide-react";
import { GlassButton } from "./glass-button";
import { GlassCard } from "./glass-card";

export function SearchForm() {
  const router = useRouter();
  const [city, setCity] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("1");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (city) params.set("city", city);
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (guests) params.set("guests", guests);
    router.push(`/search?${params.toString()}`);
  };

  return (
    <GlassCard className="p-2">
      <form onSubmit={handleSearch} className="flex flex-col lg:flex-row gap-2">
        {/* City */}
        <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors">
          <MapPin className="h-5 w-5 text-indigo-400 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-white/50">Where</p>
            <input
              type="text"
              placeholder="Search destinations"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full bg-transparent text-sm text-white placeholder:text-white/30 outline-none"
            />
          </div>
        </div>

        <div className="hidden lg:block w-px bg-white/10 my-2" />

        {/* Check In */}
        <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors">
          <Calendar className="h-5 w-5 text-indigo-400 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-white/50">Check in</p>
            <input
              type="date"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full bg-transparent text-sm text-white placeholder:text-white/30 outline-none [color-scheme:dark]"
            />
          </div>
        </div>

        <div className="hidden lg:block w-px bg-white/10 my-2" />

        {/* Check Out */}
        <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors">
          <Calendar className="h-5 w-5 text-indigo-400 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-white/50">Check out</p>
            <input
              type="date"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full bg-transparent text-sm text-white placeholder:text-white/30 outline-none [color-scheme:dark]"
            />
          </div>
        </div>

        <div className="hidden lg:block w-px bg-white/10 my-2" />

        {/* Guests */}
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-colors">
          <Users className="h-5 w-5 text-indigo-400 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-medium text-white/50">Guests</p>
            <select
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="bg-transparent text-sm text-white outline-none appearance-none cursor-pointer"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n} className="bg-gray-900 text-white">
                  {n} {n === 1 ? "guest" : "guests"}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Search Button */}
        <div className="flex items-center p-1">
          <GlassButton
            type="submit"
            variant="primary"
            className="w-full lg:w-auto lg:aspect-square lg:h-12 lg:px-0 rounded-xl"
          >
            <Search className="h-5 w-5" />
            <span className="lg:hidden">Search</span>
          </GlassButton>
        </div>
      </form>
    </GlassCard>
  );
}
