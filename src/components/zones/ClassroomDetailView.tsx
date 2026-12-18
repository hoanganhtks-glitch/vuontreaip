import { useState } from 'react';
import { ArrowRight, Clock, Sparkles, Users } from 'lucide-react';
import {
  CLASSROOM_PROFILES,
  type CampusZone,
  type ClassroomKey,
  type TimeOfDay,
  type ZoneId,
} from '../../data/schoolData';

interface ClassroomDetailViewProps {
  zone: CampusZone;
  timeOfDay: TimeOfDay;
  onSelectZone: (zoneId: ZoneId) => void;
  onBookForClass: (classId: 'lop-vung' | 'lop-nang' | 'lop-thanh') => void;
  onInquireOutdoorClass: () => void;
}

const CLASS_VISUAL_TINTS: Record<ClassroomKey, string> = {
  'lop-vung': 'saturate(0.94) brightness(1.01)',
  'lop-nang': 'saturate(0.95) brightness(1.01)',
  'lop-thanh': 'saturate(0.92) contrast(1.02)',
  'lop-ngoai-troi': 'saturate(0.95) brightness(1.01)',
};

const TIME_MODIFIER: Record<TimeOfDay, string> = {
  morning: '',
  sunset: ' sepia(0.2) brightness(0.95)',
};

export function ClassroomDetailView({
  zone,
  timeOfDay,
  onSelectZone,
  onBookForClass,
  onInquireOutdoorClass,
}: ClassroomDetailViewProps) {
  const classKey = zone.id as ClassroomKey;
  const profile = CLASSROOM_PROFILES[classKey];
  const isOutdoor = classKey === 'lop-ngoai-troi';

  const [activeTab, setActiveTab] = useState<'chuyen-mon' | 'lich-ngay'>('chuyen-mon');
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(zone.hotspots[0]?.id ?? null);
  const [imgFailed, setImgFailed] = useState(false);

  const activeHotspot =
    zone.hotspots.find((h) => h.id === activeHotspotId) ?? zone.hotspots[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Quick Class Switcher Strip: Lớp Vững ↔ Lớp Năng ↔ Lớp Thành ↔ Lớp Ngoài Trời */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/55 dark:border-white/10">
        <div className="liquid-glass-track inline-flex items-center gap-1 p-1 rounded-2xl self-start max-w-full overflow-x-auto">
          {(
            [
              { id: 'lop-vung', label: 'Lớp Vững · 13–36 tháng' },
              { id: 'lop-nang', label: 'Lớp Năng · 3–5 tuổi' },
              { id: 'lop-thanh', label: 'Lớp Thành · 5–6 tuổi' },
              { id: 'lop-ngoai-troi', label: 'Lớp Ngoài Trời · T4 & T6' },
            ] as const
          ).map((item) => {
            const active = item.id === classKey;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectZone(item.id);
                  setActiveHotspotId(null);
                  setImgFailed(false);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'liquid-glass-accent'
                    : 'text-[#47564d] dark:text-[#b4c2ba] hover:bg-white/40 dark:hover:bg-white/8'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            if (isOutdoor) {
              onInquireOutdoorClass();
            } else {
              onBookForClass(classKey);
            }
          }}
          className="liquid-glass-accent inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <span>
            {isOutdoor ? 'Đăng ký trải nghiệm Thứ 4 & Thứ 6' : `Tư vấn & Tính phí ${profile.name}`}
          </span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Main Split: Visual Scene with Hotspots + Core Class Facts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="relative aspect-[16/9] rounded-3xl overflow-hidden ring-1 ring-white/60 dark:ring-white/15 shadow-lg bg-[#e5e3d7] dark:bg-[#132026]">
            {!imgFailed ? (
              <img
                src={zone.image}
                alt={zone.imageAlt}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover transition-[filter] duration-700 ease-out"
                style={{
                  filter: `${CLASS_VISUAL_TINTS[classKey]}${TIME_MODIFIER[timeOfDay]}`,
                  objectPosition: zone.imagePosition || '50% 50%',
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#dfe5d9] to-[#efeae0]">
                <span className="font-serif font-bold text-lg text-[#48685a]">{profile.name}</span>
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
                Góc không gian {profile.name} · {activeHotspot.label}
              </p>
              <p className="text-sm leading-relaxed text-[#24322a] dark:text-[#dce4df]">
                {activeHotspot.story}
              </p>
            </div>
          )}
        </div>

        {/* Right Summary Card */}
        <div className="liquid-glass lg:col-span-5 rounded-3xl p-5 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-[#647369] dark:text-[#96a89e]">
              {profile.ageRange}
            </p>
            <h3 className="text-2xl font-serif font-extrabold text-[#18231d] dark:text-[#f2f4ef] leading-snug tracking-tight">
              {profile.motto}
            </h3>
            <p className="text-sm leading-relaxed text-[#3c4b42] dark:text-[#c5d1ca]">
              {profile.summary}
            </p>
          </div>

          {/* Structured Key Class Metrics */}
          <dl className="divide-y divide-white/50 dark:divide-white/10 border-t border-b border-white/50 dark:border-white/10 text-sm">
            <div className="py-2.5 flex items-center justify-between gap-3">
              <dt className="text-[#5e6d64] dark:text-[#98a9a0] inline-flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#48685a] dark:text-[#89bea8]" aria-hidden="true" />
                <span>Sĩ số & Tỷ lệ cô/bé</span>
              </dt>
              <dd className="font-bold text-[#18231d] dark:text-[#eef1ed] text-right tabular-nums">
                {profile.classSize} · {profile.teacherRatio}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between gap-3">
              <dt className="text-[#5e6d64] dark:text-[#98a9a0]">Học phí tham khảo</dt>
              <dd className="font-bold text-[#48685a] dark:text-[#89bea8] text-right tabular-nums">
                {profile.monthlyFeeRange}
              </dd>
            </div>
            <div className="py-2.5 flex flex-col gap-1">
              <dt className="text-xs text-[#5e6d64] dark:text-[#98a9a0]">Trọng tâm phương pháp</dt>
              <dd className="text-xs font-semibold text-[#223028] dark:text-[#dce4df]">
                {profile.methodFocus.join(' · ')}
              </dd>
            </div>
          </dl>

          <p className="text-xs leading-relaxed text-[#526158] dark:text-[#a7b6ae]">
            {profile.environmentNote}
          </p>
        </div>
      </div>

      {/* Sub-Tabs: Pedagogical Pillars vs. Daily Rhythm */}
      <div className="space-y-4">
        <div className="liquid-glass-track inline-flex items-center gap-1 p-1 rounded-2xl max-w-full overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('chuyen-mon')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all duration-300 whitespace-nowrap cursor-pointer ${
              activeTab === 'chuyen-mon'
                ? 'liquid-glass-accent'
                : 'text-[#55645b] dark:text-[#a8b8af] hover:bg-white/40 dark:hover:bg-white/8'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Chuyên môn giảng dạy {profile.name}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('lich-ngay')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all duration-300 whitespace-nowrap cursor-pointer ${
              activeTab === 'lich-ngay'
                ? 'liquid-glass-accent'
                : 'text-[#55645b] dark:text-[#a8b8af] hover:bg-white/40 dark:hover:bg-white/8'
            }`}
          >
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isOutdoor
                ? 'Lịch Thứ 4 (Nghệ thuật) & Thứ 6 (Thực hành)'
                : 'Nhịp sinh hoạt một ngày (07:00 – 16:30)'}
            </span>
          </button>
        </div>

        {activeTab === 'chuyen-mon' ? (
          <div key="tab-chuyen-mon" className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-gentle-fade">
            {profile.pillars.map((pillar, index) => (
              <div
                key={pillar.title}
                className="liquid-glass-soft rounded-2xl p-5 space-y-2"
              >
                <p className="text-xs font-semibold text-[#6c7b72] dark:text-[#96a89e] tabular-nums">
                  0{index + 1}. Trụ cột chuyên môn
                </p>
                <h4 className="text-base font-serif font-extrabold text-[#18231d] dark:text-[#f2f4ef]">
                  {pillar.title}
                </h4>
                <p className="text-sm leading-relaxed text-[#435349] dark:text-[#c0ccc5]">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div
            key="tab-lich-ngay"
            className="liquid-glass-soft rounded-2xl divide-y divide-white/50 dark:divide-white/10 animate-gentle-fade"
          >
            {profile.dailySchedule.map((row) => (
              <div
                key={row.time}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-6"
              >
                <span className="text-xs font-bold text-[#48685a] dark:text-[#89bea8] tabular-nums w-32 shrink-0">
                  {row.time}
                </span>
                <span className="text-sm text-[#24322a] dark:text-[#dce4df]">
                  {row.activity}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
