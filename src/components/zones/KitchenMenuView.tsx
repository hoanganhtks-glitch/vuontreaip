import { useState } from 'react';
import { ShieldCheck, Utensils } from 'lucide-react';
import {
  formatVnd,
  KITCHEN_SAFETY_PILLARS,
  SCHOOL_INFO,
  WEEKLY_MENU,
  type CampusZone,
  type TimeOfDay,
} from '../../data/schoolData';

interface KitchenMenuViewProps {
  zone: CampusZone;
  timeOfDay: TimeOfDay;
}

const IMAGE_FILTERS: Record<TimeOfDay, string> = {
  morning: 'brightness(1.01) saturate(0.95)',
  sunset: 'brightness(0.95) saturate(0.98) sepia(0.2)',
};

export function KitchenMenuView({ zone, timeOfDay }: KitchenMenuViewProps) {
  const [selectedDayKey, setSelectedDayKey] = useState(WEEKLY_MENU[0].dayKey);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(zone.hotspots[0]?.id ?? null);
  const [imgFailed, setImgFailed] = useState(false);

  const currentMenu =
    WEEKLY_MENU.find((d) => d.dayKey === selectedDayKey) ?? WEEKLY_MENU[0];
  const activeHotspot =
    zone.hotspots.find((h) => h.id === activeHotspotId) ?? zone.hotspots[0] ?? null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Visual Kitchen Scene with Hotspots */}
        <div className="lg:col-span-6 space-y-3">
          <div className="relative aspect-[16/9] rounded-3xl overflow-hidden ring-1 ring-white/60 dark:ring-white/15 shadow-lg bg-[#e8e3d5] dark:bg-[#142026]">
            {!imgFailed ? (
              <img
                src={zone.image}
                alt={zone.imageAlt}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover transition-[filter] duration-700 ease-out"
                style={{
                  filter: IMAGE_FILTERS[timeOfDay],
                  objectPosition: zone.imagePosition || '50% 50%',
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#e7decb] to-[#dfe5d9]">
                <span className="font-serif font-bold text-lg text-[#48685a]">{zone.name}</span>
              </div>
            )}

            {zone.hotspots.map((spot) => {
              const selected = activeHotspot?.id === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setActiveHotspotId(spot.id)}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  aria-label={spot.label}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 cursor-pointer focus:outline-none"
                >
                  <span
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center shadow-md transition-all duration-300 group-hover:scale-110 ${
                      selected
                        ? 'bg-[#48685a] border-white/90 text-[#faf7f0] scale-110'
                        : 'liquid-glass-media-light border-[#48685a]/80 text-[#48685a]'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  </span>
                  <span
                    className={`hidden sm:inline-block px-2.5 py-1 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all duration-300 ${
                      selected
                        ? 'liquid-glass-accent'
                        : 'liquid-glass-media-light text-[#253029]'
                    }`}
                  >
                    {spot.label}
                  </span>
                </button>
              );
            })}
          </div>

          {activeHotspot && (
            <div
              key={activeHotspot.id}
              className="liquid-glass-soft rounded-2xl p-4 space-y-1 animate-gentle-fade"
            >
              <p className="text-xs font-semibold text-[#647369] dark:text-[#96a89e]">
                Góc bếp Vườn Trẻ AIP · {activeHotspot.label}
              </p>
              <p className="text-sm leading-relaxed text-[#24322a] dark:text-[#dce4df]">
                {activeHotspot.story}
              </p>
            </div>
          )}

          <p className="text-sm leading-relaxed text-[#3e4e45] dark:text-[#c2cfc8] pt-1">
            {zone.intro}
          </p>
        </div>

        {/* Interactive Daily 4-Meal Menu */}
        <div className="liquid-glass lg:col-span-6 rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-white/55 dark:border-white/10">
            <div>
              <p className="text-xs font-semibold text-[#647369] dark:text-[#96a89e]">
                Thực đơn bán trú 4 bữa/ngày · {formatVnd(SCHOOL_INFO.mealFeePerDay)}/ngày
              </p>
              <h3 className="text-xl font-serif font-extrabold text-[#18231d] dark:text-[#f2f4ef] mt-0.5 tracking-tight">
                {currentMenu.dayLabel} — {currentMenu.theme}
              </h3>
            </div>
            <Utensils className="w-5 h-5 text-[#b86f24] dark:text-[#e3a852] shrink-0" aria-hidden="true" />
          </div>

          {/* Day Selector Tabs */}
          <div
            role="tablist"
            aria-label="Chọn ngày xem thực đơn bán trú"
            className="liquid-glass-track inline-flex items-center gap-1 p-1 rounded-2xl overflow-x-auto max-w-full"
          >
            {WEEKLY_MENU.map((day) => {
              const active = day.dayKey === selectedDayKey;
              return (
                <button
                  key={day.dayKey}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedDayKey(day.dayKey)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'liquid-glass-accent'
                      : 'text-[#4a5950] dark:text-[#b1c0b8] hover:bg-white/40 dark:hover:bg-white/8'
                  }`}
                >
                  {day.dayLabel}
                </button>
              );
            })}
          </div>

          {/* 4 Meals List with gentle fade on day change */}
          <div
            key={selectedDayKey}
            className="divide-y divide-white/50 dark:divide-white/10 animate-gentle-fade"
          >
            {currentMenu.meals.map((meal) => (
              <div key={meal.slot} className="py-3.5 first:pt-1 last:pb-1 space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#48685a] dark:text-[#89bea8]">
                    {meal.slot}
                  </span>
                  <span className="text-[#6c7b72] dark:text-[#96a89e] tabular-nums">
                    {meal.time}
                  </span>
                </div>
                <p className="text-sm font-semibold text-[#18231d] dark:text-[#eef1ed] leading-snug">
                  {meal.dish}
                </p>
                <p className="text-xs text-[#5d6c63] dark:text-[#9db0a6]">
                  {meal.nutritionNote}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4 Peace-of-Mind Food Safety Pillars */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#48685a] dark:text-[#89bea8]" aria-hidden="true" />
          <h4 className="text-base font-serif font-extrabold text-[#18231d] dark:text-[#f2f4ef]">
            Tiêu chuẩn an tâm từ gian bếp Vườn Trẻ AIP
          </h4>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {KITCHEN_SAFETY_PILLARS.map((item, idx) => (
            <div
              key={item.title}
              className="liquid-glass-soft rounded-2xl p-4 space-y-1.5"
            >
              <p className="text-xs font-semibold text-[#6d7c73] dark:text-[#96a89e] tabular-nums">
                0{idx + 1}. Cam kết
              </p>
              <h5 className="text-sm font-bold text-[#18231d] dark:text-[#f0f3ee]">
                {item.title}
              </h5>
              <p className="text-xs leading-relaxed text-[#48574e] dark:text-[#b9c6bf]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
