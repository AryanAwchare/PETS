import React, { useState, useEffect } from 'react';
import { 
  Phone, 
  MapPin, 
  Navigation, 
  Clock, 
  Star,
  AlertCircle,
  ShieldAlert,
  Wifi,
  Heart,
  Edit2,
  Save,
  X,
  Loader2,
  Crosshair,
  LocateFixed
} from 'lucide-react';
import { cn } from '../lib/utils';
import * as api from '../services/api';

interface PreferredClinic {
  name: string;
  phone: string;
  address: string;
}

export default function Emergency() {
  const [preferredClinic, setPreferredClinic] = useState<PreferredClinic | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<PreferredClinic>({
    name: '',
    phone: '',
    address: ''
  });

  const [isSaving, setIsSaving] = useState(false);

  // Geolocation state
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number; address: string } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const handleLocateMe = async () => {
    setIsLocating(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      setIsLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Reverse geocode using free Nominatim API
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=16&addressdetails=1`
          );
          const data = await resp.json();
          const address = data.display_name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
          setUserLocation({ lat: latitude, lng: longitude, address });
        } catch {
          // If reverse geocoding fails, still show coordinates
          setUserLocation({ lat: latitude, lng: longitude, address: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}` });
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        setLocationError(
          err.code === 1
            ? 'Location access denied. Please enable location permissions.'
            : 'Unable to retrieve your location. Please try again.'
        );
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  useEffect(() => {
    // Try backend first, then localStorage
    (async () => {
      try {
        const clinic = await api.getPreferredClinic();
        if (clinic) {
          setPreferredClinic(clinic);
          setFormData(clinic);
          return;
        }
      } catch { /* backend unavailable */ }

      // Fallback to localStorage
      const saved = localStorage.getItem('paws_check_preferred_vet');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setPreferredClinic(parsed);
          setFormData(parsed);
        } catch { /* ignore */ }
      }
    })();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    // Save locally immediately
    localStorage.setItem('paws_check_preferred_vet', JSON.stringify(formData));
    setPreferredClinic(formData);
    setIsEditing(false);

    // Persist to backend
    try {
      await api.savePreferredClinic(formData);
    } catch {
      console.warn('Could not save clinic to backend');
    } finally {
      setIsSaving(false);
    }
  };

  const clinics = [
    {
      name: 'Paws & Claws ER',
      address: '124 Vet Ave, Downtown',
      distance: '1.2 miles',
      waitTime: '15 min',
      rating: 4.9,
      phone: '(555) 123-4567',
      status: 'Open 24/7'
    },
    {
      name: 'Harbor Pet Hospital',
      address: '45 Marine Dr, Bayside',
      distance: '3.8 miles',
      waitTime: '45 min',
      rating: 4.7,
      phone: '(555) 987-6543',
      status: 'Open 24/7'
    },
    {
      name: 'Blue Ridge Specialty',
      address: '900 Hill St, Heights',
      distance: '5.1 miles',
      waitTime: '2+ hrs',
      rating: 4.8,
      phone: '(555) 456-7890',
      status: 'Open 24/7'
    }
  ];

  return (
    <div className="space-y-8 animate-in slide-in-from-right duration-500">
      <div className="bg-red-500 text-white rounded-[2.5rem] p-8 md:p-12 relative overflow-hidden shadow-2xl shadow-red-500/20">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <ShieldAlert size={120} />
        </div>
        
        <div className="relative z-10 space-y-6 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-black uppercase tracking-widest animate-pulse">
            <AlertCircle size={14} />
            Emergency Mode Active
          </div>
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter leading-none uppercase">
            Immediate Care Required?
          </h2>
          <p className="text-white/80 text-lg font-medium leading-relaxed">
            We've identified high-risk indicators. Connect instantly with the nearest available emergency clinic or call our 24/7 triage nurse.
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <a 
              href="tel:8005550199"
              className="bg-white text-red-500 px-10 py-4 rounded-full font-black text-sm uppercase tracking-widest hover:scale-105 transition-transform shadow-xl flex items-center gap-2"
            >
              <Phone size={18} />
              Call Emergency Line
            </a>
            {preferredClinic && (
              <a 
                href={`tel:${preferredClinic.phone}`}
                className="bg-emerald-500 text-white px-10 py-4 rounded-full font-black text-sm uppercase tracking-widest hover:scale-105 transition-transform shadow-xl flex items-center gap-2"
              >
                <Heart size={18} fill="currentColor" />
                Call {preferredClinic.name}
              </a>
            )}
            <button className="bg-white/10 backdrop-blur-md text-white border border-white/20 px-10 py-4 rounded-full font-black text-sm uppercase tracking-widest hover:bg-white/20 transition-all">
              Start Video Triage
            </button>
          </div>
        </div>
      </div>

      {/* Preferred Vet Clinic Section */}
      <section className="bg-white rounded-[2.5rem] p-8 border border-[#141414]/5 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600">
              <Heart size={20} fill="currentColor" />
            </div>
            <div>
              <h3 className="text-xl font-black tracking-tight uppercase">Preferred Vet Clinic</h3>
              <p className="text-xs text-[#141414]/40 font-serif italic">Your primary care provider</p>
            </div>
          </div>
          {!isEditing && (
            <button 
              onClick={() => setIsEditing(true)}
              className="p-2 hover:bg-[#141414]/5 rounded-full transition-colors text-[#141414]/60"
            >
              <Edit2 size={18} />
            </button>
          )}
        </div>

        {isEditing ? (
          <div className="grid md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40 ml-2">Clinic Name</label>
              <input 
                type="text" 
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-[#141414]/5 border-none rounded-2xl p-4 text-sm font-bold focus:ring-1 focus:ring-[#141414]/20"
                placeholder="Clinic Name"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40 ml-2">Phone Number</label>
              <input 
                type="text" 
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-[#141414]/5 border-none rounded-2xl p-4 text-sm font-bold focus:ring-1 focus:ring-[#141414]/20"
                placeholder="(555) 000-0000"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40 ml-2">Address</label>
              <input 
                type="text" 
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full bg-[#141414]/5 border-none rounded-2xl p-4 text-sm font-bold focus:ring-1 focus:ring-[#141414]/20"
                placeholder="123 Vet St, City"
              />
            </div>
            <div className="md:col-span-3 flex justify-end gap-3 pt-2">
              <button 
                onClick={() => {
                  setIsEditing(false);
                  setFormData(preferredClinic || { name: '', phone: '', address: '' });
                }}
                className="px-6 py-2 rounded-full font-bold text-xs uppercase tracking-widest text-[#141414]/60 hover:bg-[#141414]/5"
              >
                Cancel
              </button>
              <button 
                onClick={handleSave}
                className="bg-[#141414] text-[#E4E3E0] px-8 py-2 rounded-full font-black text-xs uppercase tracking-widest flex items-center gap-2 hover:scale-105 transition-transform"
              >
                <Save size={14} />
                Save Clinic
              </button>
            </div>
          </div>
        ) : preferredClinic ? (
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-6 rounded-3xl bg-[#141414]/5 border border-[#141414]/5">
            <div className="flex items-center gap-6">
              <div className="size-16 rounded-2xl bg-white flex items-center justify-center text-[#141414] shadow-sm">
                <MapPin size={24} />
              </div>
              <div>
                <h4 className="text-xl font-black tracking-tight">{preferredClinic.name}</h4>
                <p className="text-sm text-[#141414]/60 font-medium">{preferredClinic.address}</p>
                <p className="text-xs font-bold text-emerald-600 mt-1 uppercase tracking-widest">{preferredClinic.phone}</p>
              </div>
            </div>
            <div className="flex gap-3 w-full md:w-auto">
              <a 
                href={`tel:${preferredClinic.phone}`}
                className="flex-1 md:flex-none bg-emerald-500 text-white px-8 py-3 rounded-full font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
              >
                <Phone size={16} />
                Call Now
              </a>
              <button className="p-3 rounded-full border border-[#141414]/10 hover:bg-[#141414]/5 transition-colors">
                <Navigation size={18} />
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-10 border-2 border-dashed border-[#141414]/10 rounded-3xl">
            <p className="text-sm text-[#141414]/40 font-bold uppercase tracking-widest mb-4">No preferred clinic saved</p>
            <button 
              onClick={() => setIsEditing(true)}
              className="bg-[#141414] text-[#E4E3E0] px-8 py-3 rounded-full font-black text-xs uppercase tracking-widest hover:scale-105 transition-transform"
            >
              Add Your Vet
            </button>
          </div>
        )}
      </section>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-black tracking-tight uppercase">Nearby Hospitals</h3>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40">3 Clinics Found</span>
          </div>

          <div className="space-y-4">
            {clinics.map((clinic, i) => (
              <div key={i} className="bg-white rounded-3xl p-6 border border-[#141414]/5 shadow-sm hover:border-red-500/30 transition-all group cursor-pointer">
                <div className="flex justify-between items-start mb-6">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[8px] font-black uppercase tracking-widest">
                        {clinic.status}
                      </span>
                      <div className="flex items-center gap-1 text-[10px] font-bold text-orange-500">
                        <Star size={10} fill="currentColor" />
                        {clinic.rating}
                      </div>
                    </div>
                    <h4 className="text-lg font-black tracking-tight">{clinic.name}</h4>
                    <p className="text-xs text-[#141414]/40 flex items-center gap-1">
                      <MapPin size={12} /> {clinic.address} • {clinic.distance}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-black text-red-500 tracking-tighter">{clinic.waitTime}</div>
                    <p className="text-[8px] font-black uppercase tracking-widest text-[#141414]/40">Wait Time</p>
                  </div>
                </div>
                
                <div className="flex gap-3">
                  <button className="flex-1 py-3 bg-[#141414] text-[#E4E3E0] rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-[#141414]/90 transition-colors">
                    <Navigation size={14} />
                    Start GPS
                  </button>
                  <button className="size-12 rounded-xl border border-[#141414]/10 flex items-center justify-center text-[#141414] hover:bg-[#141414]/5 transition-colors">
                    <Phone size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-[2.5rem] border border-[#141414]/5 shadow-sm overflow-hidden relative min-h-[500px]">
          {/* Map Placeholder */}
          <div className="absolute inset-0 bg-[#E4E3E0]/30 flex flex-col items-center justify-center text-center p-12">
            <div className="size-20 bg-white rounded-full flex items-center justify-center mb-6 shadow-xl text-red-500 animate-bounce">
              <MapPin size={32} />
            </div>
            <h3 className="text-2xl font-black tracking-tight uppercase mb-2">Interactive Map</h3>
            <p className="text-sm text-[#141414]/40 max-w-sm mb-6">Real-time GPS tracking and clinic availability visualization.</p>
            
            {/* Locate Me Button */}
            <button
              onClick={handleLocateMe}
              disabled={isLocating}
              className={cn(
                "flex items-center gap-2.5 px-8 py-3.5 rounded-full font-black text-xs uppercase tracking-widest transition-all shadow-lg mb-4",
                isLocating
                  ? "bg-[#141414]/20 text-[#141414]/40 cursor-wait"
                  : userLocation
                    ? "bg-emerald-500 text-white hover:bg-emerald-400 shadow-emerald-500/20 hover:scale-105"
                    : "bg-[#141414] text-[#E4E3E0] hover:scale-105 shadow-[#141414]/20"
              )}
            >
              {isLocating ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Locating...
                </>
              ) : userLocation ? (
                <>
                  <LocateFixed size={16} />
                  Update Location
                </>
              ) : (
                <>
                  <Crosshair size={16} />
                  Locate Me
                </>
              )}
            </button>

            {locationError && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 text-red-600 text-[10px] font-bold uppercase tracking-widest">
                <AlertCircle size={12} />
                {locationError}
              </div>
            )}

            {!locationError && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#141414]/10 text-[10px] font-black uppercase tracking-widest shadow-sm">
                <Wifi size={14} className="text-emerald-500" />
                Live Traffic Data Active
              </div>
            )}
          </div>
          
          {/* Map Overlay Elements */}
          <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end pointer-events-none">
            <div className="glass-panel p-4 rounded-2xl shadow-xl border border-white/40 pointer-events-auto">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "size-10 rounded-full flex items-center justify-center text-white",
                  userLocation ? "bg-emerald-500" : "bg-red-500"
                )}>
                  {userLocation ? <LocateFixed size={20} /> : <AlertCircle size={20} />}
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40">Your Location</p>
                  {userLocation ? (
                    <p className="text-sm font-bold max-w-[280px] truncate" title={userLocation.address}>
                      {userLocation.address}
                    </p>
                  ) : (
                    <p className="text-sm font-bold text-[#141414]/40 italic">Tap "Locate Me" to detect</p>
                  )}
                </div>
              </div>
              {userLocation && (
                <div className="mt-2 pt-2 border-t border-[#141414]/5 flex items-center gap-4 text-[9px] font-bold text-[#141414]/30 uppercase tracking-widest">
                  <span>Lat: {userLocation.lat.toFixed(4)}</span>
                  <span>Lng: {userLocation.lng.toFixed(4)}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
