import { useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import {
  CAMPUS_ZONES,
  SCHOOL_INFO,
  type TimeOfDay,
  type ZoneId,
} from '../data/schoolData';

interface CampusDirectorySectionProps {
  timeOfDay: TimeOfDay;
  visitedIds: ZoneId[];
  onSelectZone: (zoneId: ZoneId) => void;
}

const THUMB_FILTER: Record<TimeOfDay, string> = {
  morning: 'brightness(1.01) saturate(0.95)',
  sunset: 'brightness(0.95) saturate(0.98) sepia(0.22)',
};

export function CampusDirectorySection({
  timeOfDay,
  visitedIds,
  onSelectZone,
}: CampusDirectorySectionProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section
      id="cac-khu-vuc"
      className="py-14 px-4 sm:px-6 lg:px-10"
    >
      <div className="max-w-[1360px] mx-auto space-y-12">
        {/* Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold text-[#647369]">
              Hành trình 9 điểm dừng · Khám phá từng không gian chức năng
            </p>
            <h2 className="text-2xl sm:text-3xl font-serif font-extrabold text-[#253029] text-balance tracking-tight">
              Mỗi góc nhỏ tại Vườn Trẻ AIP đều mang một câu chuyện riêng
            </h2>
          </div>
          <p className="text-sm text-[#505f56] max-w-md leading-relaxed">
            Nhấn vào bất kỳ phân khu nào để xem bảng tin Facebook, 3 lớp Vững – Năng – Thành, Lớp Học Ngoài Trời Thứ 4 & Thứ 6, bếp 4 bữa, văn phòng học phí, sân chơi và Khu Lưu bút & Kỷ niệm.
          </p>
        </div>

        {/* 9-Zone Curated 3x3 Liquid Glass Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CAMPUS_ZONES.map((zone) => {
            const isVisited = visitedIds.includes(zone.id);
            const hasFailed = failedImages[zone.id];
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => onSelectZone(zone.id)}
                className="liquid-glass group text-left rounded-3xl overflow-hidden hover:-translate-y-1 transition-all duration-400 ease-out flex flex-col cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#48685a]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#e5e3d7]/70">
                  {!hasFailed ? (
                    <img
                      src={zone.image}
                      alt={zone.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [zone.id]: true }))
                      }
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      style={{
                        filter: THUMB_FILTER[timeOfDay],
                        objectPosition: zone.imagePosition || '50% 50%',
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#dfe5d9] to-[#efeae0]">
                      <span className="font-serif font-bold text-base text-[#48685a]">{zone.shortLabel}</span>
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#647369]">
                      <span className="tabular-nums truncate font-semibold">
                        {zone.order} · {zone.floorLabel}
                      </span>
                      {isVisited ? (
                        <Check className="w-3.5 h-3.5 text-[#48685a] shrink-0" aria-hidden="true" />
                      ) : (
                        <ArrowUpRight className="w-3.5 h-3.5 text-[#647369] group-hover:text-[#48685a] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300 shrink-0" aria-hidden="true" />
                      )}
                    </div>
                    <h3 className="text-lg font-serif font-extrabold text-[#253029] group-hover:text-[#48685a] transition-colors">
                      {zone.name}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#505f56]">
                      {zone.roleLine}
                    </p>
                  </div>

                  <span className="text-xs font-bold text-[#48685a]">
                    {isVisited ? 'Đã ghé thăm · Xem lại' : 'Bước vào xem chi tiết'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Philosophy & Admissions Liquid Glass Strip */}
        <div
          id="hoc-phi"
          className="liquid-glass rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
        >
          <div className="lg:col-span-7 space-y-2.5">
            <p className="text-xs font-semibold text-[#647369] dark:text-[#96a89e]">
              {SCHOOL_INFO.philosophy} · {SCHOOL_INFO.inspiration}
            </p>
            <h3 className="text-2xl font-serif font-extrabold text-[#253029] dark:text-[#f1eee6] text-balance tracking-tight">
              Nơi tuổi thơ được lớn lên chậm rãi, an toàn và tự do khám phá
            </h3>
            <p className="text-sm leading-relaxed text-[#48574f] dark:text-[#bdcac2] max-w-2xl">
              Vườn Trẻ AIP đón các bé từ độ tuổi đi vững (13 tháng) đến 6 tuổi qua ba chặng trưởng thành: <strong>Lớp Vững</strong>, <strong>Lớp Năng</strong> và <strong>Lớp Thành</strong>. Học phí chính khóa từ 3,5 – 6,2 triệu đồng/tháng và tiền ăn bán trú 80.000đ/ngày cho 4 bữa tươi sạch mỗi ngày.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectZone('van-phong')}
              className="liquid-glass-accent px-5 py-2.5 text-sm font-bold rounded-xl whitespace-nowrap cursor-pointer"
            >
              Tính học phí & Đặt lịch thăm trường
            </button>
            <button
              type="button"
              onClick={() => onSelectZone('bep-an')}
              className="liquid-glass-soft px-4 py-2.5 text-sm font-semibold rounded-xl text-[#28312b] dark:text-[#e6ece8] hover:scale-[1.02] transition-all duration-300 whitespace-nowrap cursor-pointer"
            >
              Xem thực đơn 4 bữa
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
