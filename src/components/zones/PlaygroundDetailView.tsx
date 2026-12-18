import { useState } from 'react';
import { Leaf } from 'lucide-react';
import {
  PLAYGROUND_TOYS,
  type CampusZone,
  type TimeOfDay,
} from '../../data/schoolData';

interface PlaygroundDetailViewProps {
  zone: CampusZone;
  timeOfDay: TimeOfDay;
}

const IMAGE_FILTERS: Record<TimeOfDay, string> = {
  morning: 'brightness(1.01) saturate(0.95)',
  sunset: 'brightness(0.95) saturate(0.98) sepia(0.22) hue-rotate(-6deg)',
};

export function PlaygroundDetailView({ zone, timeOfDay }: PlaygroundDetailViewProps) {
  const [selectedToyId, setSelectedToyId] = useState<string>(PLAYGROUND_TOYS[1].id);
  const [imgFailed, setImgFailed] = useState(false);

  const selectedToy =
    PLAYGROUND_TOYS.find((t) => t.id === selectedToyId) ?? PLAYGROUND_TOYS[0];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Playground Scene with 5 Toy Hotspots */}
        <div className="lg:col-span-7 space-y-3">
          <div className="relative aspect-[16/9] rounded-3xl overflow-hidden ring-1 ring-white/60 dark:ring-white/15 shadow-lg bg-[#dce8d4] dark:bg-[#132026]">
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
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#dfe5d9] to-[#efeae0]">
                <span className="font-serif font-bold text-lg text-[#48685a]">{zone.name}</span>
              </div>
            )}

            {PLAYGROUND_TOYS.map((toy, idx) => {
              const active = toy.id === selectedToyId;
              return (
                <button
                  key={toy.id}
                  type="button"
                  onClick={() => setSelectedToyId(toy.id)}
                  style={{ left: `${toy.x}%`, top: `${toy.y}%` }}
                  aria-label={`Xem đồ chơi: ${toy.name}`}
                  className="group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer focus:outline-none"
                >
                  <span
                    className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-[11px] font-bold tabular-nums shadow-md transition-all duration-300 group-hover:scale-110 ${
                      active
                        ? 'bg-[#48685a] border-white/90 text-[#faf7f0] scale-110'
                        : 'liquid-glass-media-light border-[#48685a]/80 text-[#48685a]'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span
                    className={`mt-1 hidden sm:inline-block px-2.5 py-0.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all duration-300 ${
                      active ? 'liquid-glass-accent' : 'liquid-glass-media-light text-[#253029]'
                    }`}
                  >
                    {toy.zoneTag}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-sm leading-relaxed text-[#3e4e45] dark:text-[#c2cfc8]">
            {zone.intro}
          </p>
        </div>

        {/* Focused Selected Toy Card with smooth fade */}
        <div
          key={selectedToy.id}
          className="liquid-glass lg:col-span-5 rounded-3xl p-5 space-y-4 animate-gentle-fade"
        >
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-white/55 dark:border-white/10">
            <div>
              <p className="text-xs font-semibold text-[#647369] dark:text-[#96a89e]">
                {selectedToy.zoneTag} · {selectedToy.ageGroup}
              </p>
              <h3 className="text-xl font-serif font-extrabold text-[#18231d] dark:text-[#f2f4ef] mt-0.5 tracking-tight">
                {selectedToy.name}
              </h3>
            </div>
            <Leaf className="w-5 h-5 text-[#48685a] dark:text-[#89bea8] shrink-0" aria-hidden="true" />
          </div>

          <p className="text-sm leading-relaxed text-[#37463d] dark:text-[#c7d3cc]">
            {selectedToy.description}
          </p>

          <dl className="divide-y divide-white/50 dark:divide-white/10 border-t border-white/50 dark:border-white/10 text-sm">
            <div className="py-3 space-y-1">
              <dt className="text-xs font-semibold text-[#647369] dark:text-[#96a89e]">
                Chất liệu & Độ an toàn
              </dt>
              <dd className="text-[#1c2621] dark:text-[#eef1ed] font-semibold">
                {selectedToy.material}
              </dd>
            </div>
            <div className="py-3 space-y-1">
              <dt className="text-xs font-semibold text-[#647369] dark:text-[#96a89e]">
                Giá trị phát triển cho bé
              </dt>
              <dd className="text-[#48685a] dark:text-[#89bea8] font-bold">
                {selectedToy.benefit}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Full 5-Toy Selector Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {PLAYGROUND_TOYS.map((toy, idx) => {
          const active = toy.id === selectedToyId;
          return (
            <button
              key={toy.id}
              type="button"
              onClick={() => setSelectedToyId(toy.id)}
              className={`text-left rounded-2xl p-4 transition-all duration-300 cursor-pointer space-y-1 ${
                active
                  ? 'liquid-glass ring-1 ring-[#48685a]/45 dark:ring-[#89bea8]/50 -translate-y-0.5'
                  : 'liquid-glass-soft hover:-translate-y-0.5'
              }`}
            >
              <p className="text-[11px] font-semibold text-[#6a7970] dark:text-[#96a89e] tabular-nums">
                0{idx + 1}. {toy.zoneTag}
              </p>
              <h4 className="text-sm font-bold text-[#18231d] dark:text-[#f0f3ee] leading-snug">
                {toy.name}
              </h4>
              <p className="text-xs text-[#5d6c63] dark:text-[#9fb1a7]">{toy.ageGroup}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
