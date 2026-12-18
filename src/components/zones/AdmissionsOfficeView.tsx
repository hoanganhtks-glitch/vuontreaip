import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { Calendar, CheckCircle2, Mail, Phone } from 'lucide-react';
import {
  CLASSROOM_PROFILES,
  formatVnd,
  getRecommendedClassByAge,
  SCHOOL_INFO,
  TUITION_ESTIMATE_CONFIG,
  type CampusZone,
  type TimeOfDay,
} from '../../data/schoolData';
import {
  db,
  handleFirestoreError,
  isAdminUser,
  OperationType,
  signInWithGoogle,
} from '../../lib/firebase';

interface AdmissionsOfficeViewProps {
  zone: CampusZone;
  timeOfDay: TimeOfDay;
  user: User | null;
  authReady: boolean;
  preselectedClass?: 'lop-vung' | 'lop-nang' | 'lop-thanh' | null;
  preselectedNote?: string;
}

const OFFICE_IMAGE_FILTERS: Record<TimeOfDay, string> = {
  morning: 'brightness(1.01) saturate(0.95)',
  sunset: 'brightness(0.95) saturate(0.98) sepia(0.22)',
};

type PreferredSlot = 'sang-trong-tuan' | 'chieu-trong-tuan' | 'sang-thu-bay';
type ConsultationStatus = 'new' | 'contacted' | 'scheduled' | 'completed';

interface ConsultationRecord {
  id: string;
  parentName: string;
  phone: string;
  childAgeMonths: number;
  recommendedClass: 'lop-vung' | 'lop-nang' | 'lop-thanh';
  preferredSlot: PreferredSlot;
  note: string;
  status: ConsultationStatus;
}

const SLOT_LABELS: Record<PreferredSlot, string> = {
  'sang-trong-tuan': 'Buổi sáng Thứ 2 – Thứ 6 (08:30 – 10:30)',
  'chieu-trong-tuan': 'Buổi chiều Thứ 2 – Thứ 6 (15:00 – 16:30)',
  'sang-thu-bay': 'Sáng Thứ 7 (Theo lịch hẹn riêng)',
};

const STATUS_LABELS: Record<ConsultationStatus, string> = {
  new: 'Mới tiếp nhận',
  contacted: 'Đã liên hệ',
  scheduled: 'Đã chốt lịch thăm',
  completed: 'Hoàn tất',
};

const PHONE_REGEX = /^[0-9+\-\s().]{8,20}$/;

export function AdmissionsOfficeView({
  zone,
  timeOfDay,
  user,
  authReady,
  preselectedClass,
  preselectedNote,
}: AdmissionsOfficeViewProps) {
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(
    zone.hotspots[0]?.id ?? null
  );
  const [imgFailed, setImgFailed] = useState(false);

  const activeHotspot =
    zone.hotspots.find((h) => h.id === activeHotspotId) ?? zone.hotspots[0] ?? null;

  // Interactive Tuition Calculator State
  const initialAge =
    preselectedClass === 'lop-thanh'
      ? 62
      : preselectedClass === 'lop-nang'
        ? 44
        : 22;

  const [ageMonths, setAgeMonths] = useState<number>(initialAge);
  const [schoolDays, setSchoolDays] = useState<number>(22);
  const [includeWorkshop, setIncludeWorkshop] = useState<boolean>(false);

  const suggestedClass = getRecommendedClassByAge(ageMonths);
  const tuitionInfo = TUITION_ESTIMATE_CONFIG[suggestedClass];
  const mealTotal = schoolDays * SCHOOL_INFO.mealFeePerDay;
  const workshopEstimate = includeWorkshop ? 450000 : 0;
  const estimatedTotal = tuitionInfo.baseMonthlyFee + mealTotal + workshopEstimate;

  // Consultation Form State
  const [parentName, setParentName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [preferredSlot, setPreferredSlot] = useState<PreferredSlot>('sang-trong-tuan');
  const [note, setNote] = useState(preselectedNote || '');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // User's own / Admin consultation requests
  const [records, setRecords] = useState<ConsultationRecord[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);

  const isAdmin = isAdminUser(user);

  useEffect(() => {
    if (user?.displayName && !parentName) {
      setParentName(user.displayName);
    }
  }, [user, parentName]);

  useEffect(() => {
    if (preselectedClass) {
      setAgeMonths(
        preselectedClass === 'lop-thanh' ? 62 : preselectedClass === 'lop-nang' ? 44 : 22
      );
    }
  }, [preselectedClass]);

  useEffect(() => {
    if (preselectedNote) {
      setNote(preselectedNote);
    }
  }, [preselectedNote]);

  useEffect(() => {
    if (!authReady || !user) {
      setRecords([]);
      return;
    }
    const currentUid = user.uid;
    let mounted = true;
    async function loadRequests() {
      setLoadingRecords(true);
      try {
        const q = isAdmin
          ? query(
              collection(db, 'consultation_requests'),
              orderBy('createdAt', 'desc'),
              limit(25)
            )
          : query(
              collection(db, 'consultation_requests'),
              where('submittedBy', '==', currentUid),
              limit(10)
            );
        const snap = await getDocs(q);
        if (!mounted) return;
        const loaded = snap.docs
          .map((d) => {
            const data = d.data();
            const createdMs =
              data.createdAt && typeof data.createdAt.toMillis === 'function'
                ? data.createdAt.toMillis()
                : 0;
            return {
              createdMs,
              record: {
                id: d.id,
                parentName: String(data.parentName || ''),
                phone: String(data.phone || ''),
                childAgeMonths: Number(data.childAgeMonths || 24),
                recommendedClass:
                  (data.recommendedClass as 'lop-vung' | 'lop-nang' | 'lop-thanh') || 'lop-vung',
                preferredSlot: (data.preferredSlot as PreferredSlot) || 'sang-trong-tuan',
                note: String(data.note || ''),
                status: (data.status as ConsultationStatus) || 'new',
              } satisfies ConsultationRecord,
            };
          })
          .sort((a, b) => b.createdMs - a.createdMs)
          .map((item) => item.record);
        setRecords(loaded);
      } catch (err) {
        console.error('Could not load consultation_requests:', err);
      } finally {
        if (mounted) setLoadingRecords(false);
      }
    }
    void loadRequests();
    return () => {
      mounted = false;
    };
  }, [authReady, user, isAdmin]);

  const handleSignIn = async () => {
    setSigningIn(true);
    setFormError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error(err);
      setFormError('Không thể đăng nhập Google lúc này. Bạn có thể gọi trực tiếp hotline của trường.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFormError(null);
    setSubmitSuccess(false);

    const cleanName = parentName.trim();
    const cleanPhone = phone.trim();
    const cleanNote = note.trim();

    if (cleanName.length < 2 || cleanName.length > 80) {
      setFormError('Vui lòng nhập họ tên phụ huynh (2 – 80 ký tự).');
      return;
    }
    if (!PHONE_REGEX.test(cleanPhone)) {
      setFormError('Số điện thoại cần có 8 – 20 ký tự số hợp lệ.');
      return;
    }
    if (cleanNote.length > 400) {
      setFormError('Ghi chú tối đa 400 ký tự.');
      return;
    }

    setSubmitting(true);
    try {
      const clampedAge = Math.max(6, Math.min(84, Math.round(ageMonths)));
      const docRef = await addDoc(collection(db, 'consultation_requests'), {
        submittedBy: user.uid,
        parentName: cleanName,
        phone: cleanPhone,
        childAgeMonths: clampedAge,
        recommendedClass: suggestedClass,
        preferredSlot,
        note: cleanNote,
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setRecords((prev) => [
        {
          id: docRef.id,
          parentName: cleanName,
          phone: cleanPhone,
          childAgeMonths: clampedAge,
          recommendedClass: suggestedClass,
          preferredSlot,
          note: cleanNote,
          status: 'new',
        },
        ...prev,
      ]);
      setPhone('');
      setNote('');
      setSubmitSuccess(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'consultation_requests');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminStatusChange = async (recordId: string, nextStatus: ConsultationStatus) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'consultation_requests', recordId), { status: nextStatus });
      setRecords((prev) =>
        prev.map((r) => (r.id === recordId ? { ...r, status: nextStatus } : r))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `consultation_requests/${recordId}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Interactive Steiner Watercolor Office Scene + Welcome & Direct Contact */}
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
                  filter: OFFICE_IMAGE_FILTERS[timeOfDay],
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
                Góc Văn phòng tuyển sinh · {activeHotspot.label}
              </p>
              <p className="text-sm leading-relaxed text-[#24322a] dark:text-[#dce4df]">
                {activeHotspot.story}
              </p>
            </div>
          )}
        </div>

        {/* Right Reception Welcome & Hotline Card */}
        <div className="liquid-glass lg:col-span-5 rounded-3xl p-5 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-[#5c6b61] dark:text-[#96a89e]">
              Hiên đón tiếp phụ huynh · Minh bạch học phí & Lộ trình lớp
            </p>
            <h3 className="text-2xl font-serif font-extrabold text-[#18231d] dark:text-[#f2f4ef] leading-snug tracking-tight">
              Cô & bé chào đón ba mẹ ghé trò chuyện
            </h3>
            <p className="text-sm leading-relaxed text-[#38473e] dark:text-[#c5d1ca]">
              {zone.intro}
            </p>
          </div>

          <div className="space-y-3 pt-3 border-t border-white/55 dark:border-white/10">
            <p className="text-xs text-[#647369] dark:text-[#96a89e]">
              Địa chỉ: {SCHOOL_INFO.shortAddress} · {SCHOOL_INFO.hoursLabel}
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={SCHOOL_INFO.hotlineHref}
                className="liquid-glass-accent inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="tabular-nums">Gọi {SCHOOL_INFO.hotline}</span>
              </a>
              <a
                href={`mailto:${SCHOOL_INFO.email}`}
                className="liquid-glass-soft inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[#1c2621] dark:text-[#e6ece8] text-xs font-semibold hover:scale-[1.02] transition-all duration-300 whitespace-nowrap"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{SCHOOL_INFO.email}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Studio: Tuition Estimator + Consultation Booking */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Interactive Class Recommendation & Tuition Estimator */}
        <div className="liquid-glass lg:col-span-6 rounded-3xl p-5 space-y-5">
          <div className="pb-3 border-b border-white/55 dark:border-white/10">
            <p className="text-xs font-semibold text-[#647369] dark:text-[#96a89e]">
              Công cụ tham khảo nhanh
            </p>
            <h3 className="text-xl font-serif font-extrabold text-[#18231d] dark:text-[#f2f4ef] mt-0.5 tracking-tight">
              Gợi Ý Lớp & Dự Tính Chi Phí Tháng
            </h3>
          </div>

          {/* Age Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="child-age-slider" className="font-semibold text-[#223028] dark:text-[#dce4df]">
                Độ tuổi hiện tại của bé
              </label>
              <span className="font-bold text-[#48685a] dark:text-[#89bea8] tabular-nums">
                {ageMonths} tháng ({(ageMonths / 12).toFixed(1)} tuổi)
              </span>
            </div>
            <input
              id="child-age-slider"
              type="range"
              min={13}
              max={72}
              value={ageMonths}
              onChange={(e) => setAgeMonths(Number(e.target.value))}
              className="w-full accent-[#48685a] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#6d7c73] dark:text-[#96a89e] tabular-nums">
              <span>13 tháng (Lớp Vững)</span>
              <span>36 tháng (Lớp Năng)</span>
              <span>60–72 tháng (Lớp Thành)</span>
            </div>
          </div>

          {/* School Days Selector */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-[#223028] dark:text-[#dce4df]">
              Số ngày ăn bán trú dự kiến / tháng
            </span>
            <div className="liquid-glass-track inline-flex items-center gap-1 p-1 rounded-xl">
              {[20, 21, 22].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSchoolDays(d)}
                  className={`px-3 py-1 text-xs font-semibold rounded-lg tabular-nums transition-all duration-300 cursor-pointer ${
                    schoolDays === d
                      ? 'liquid-glass-accent'
                      : 'text-[#4c5b52] dark:text-[#b4c2ba] hover:bg-white/40 dark:hover:bg-white/8'
                  }`}
                >
                  {d} ngày
                </button>
              ))}
            </div>
          </div>

          {/* Optional Extracurricular Toggle */}
          <label className="flex items-start gap-2.5 text-sm text-[#2c3a32] dark:text-[#d0dcd5] cursor-pointer">
            <input
              type="checkbox"
              checked={includeWorkshop}
              onChange={(e) => setIncludeWorkshop(e.target.checked)}
              className="mt-1 accent-[#48685a] rounded cursor-pointer"
            />
            <span>
              Dự tính thêm lớp ngoại khóa cuối tuần <strong>"Để Con Được Làm"</strong> (tham khảo ~450.000đ/tháng)
            </span>
          </label>

          {/* Breakdown Result Box */}
          <div className="liquid-glass-soft rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/50 dark:border-white/10">
              <span className="text-xs text-[#647369] dark:text-[#96a89e]">Lớp phù hợp nhất</span>
              <span className="text-sm font-serif font-extrabold text-[#48685a] dark:text-[#89bea8]">
                {tuitionInfo.label}
              </span>
            </div>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-[#55645b] dark:text-[#a8b8af]">
                  Học phí chính khóa ({tuitionInfo.rangeText})
                </dt>
                <dd className="font-semibold tabular-nums text-[#18231d] dark:text-[#eef1ed]">
                  {formatVnd(tuitionInfo.baseMonthlyFee)}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#55645b] dark:text-[#a8b8af]">
                  Tiền ăn 4 bữa/ngày ({schoolDays} ngày × 80.000đ)
                </dt>
                <dd className="font-semibold tabular-nums text-[#18231d] dark:text-[#eef1ed]">
                  {formatVnd(mealTotal)}
                </dd>
              </div>
              {includeWorkshop && (
                <div className="flex justify-between gap-2 animate-gentle-fade">
                  <dt className="text-[#55645b] dark:text-[#a8b8af]">Ngoại khóa "Để Con Được Làm"</dt>
                  <dd className="font-semibold tabular-nums text-[#18231d] dark:text-[#eef1ed]">
                    {formatVnd(workshopEstimate)}
                  </dd>
                </div>
              )}
              <div className="pt-2 border-t border-white/50 dark:border-white/10 flex justify-between items-baseline">
                <dt className="font-bold text-[#18231d] dark:text-[#f2f4ef]">
                  Ước tính tổng / tháng
                </dt>
                <dd className="text-lg font-serif font-extrabold text-[#48685a] dark:text-[#89bea8] tabular-nums">
                  {formatVnd(estimatedTotal)}
                </dd>
              </div>
            </dl>
            <p className="text-[11px] leading-relaxed text-[#647369] dark:text-[#96a89e]">
              Mức phí trên mang tính tham khảo theo khung học phí Vườn Trẻ AIP (3,5 – 6,2 triệu/tháng). Trường thường có chính sách tuần trải nghiệm làm quen & ưu đãi đầu năm học cho bé mới.
            </p>
          </div>

          {/* 3-Class Quick Reference */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#47564d] dark:text-[#a8b8af]">
              Tóm tắt 3 phân khu lớp học
            </p>
            <div className="divide-y divide-white/50 dark:divide-white/10 text-xs">
              {(['lop-vung', 'lop-nang', 'lop-thanh'] as const).map((k) => {
                const c = CLASSROOM_PROFILES[k];
                return (
                  <div key={k} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-[#18231d] dark:text-[#eef1ed]">{c.name}</span>
                      <span className="text-[#647369] dark:text-[#96a89e]"> · {c.ageRange}</span>
                    </div>
                    <span className="tabular-nums font-semibold text-[#48685a] dark:text-[#89bea8] whitespace-nowrap">
                      {c.monthlyFeeRange}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT: Consultation & Tour Booking Form (Firestore) */}
        <div className="liquid-glass lg:col-span-6 rounded-3xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-white/55 dark:border-white/10">
            <div>
              <p className="text-xs font-semibold text-[#647369] dark:text-[#96a89e]">
                Đăng ký trực tuyến · Bảo mật thông tin phụ huynh
              </p>
              <h3 className="text-xl font-serif font-extrabold text-[#18231d] dark:text-[#f2f4ef] mt-0.5 tracking-tight">
                Đặt Lịch Tham Quan & Nhận Tư Vấn
              </h3>
            </div>
            <Calendar className="w-5 h-5 text-[#48685a] dark:text-[#89bea8] shrink-0" aria-hidden="true" />
          </div>

          {!user ? (
            <div className="liquid-glass-soft rounded-2xl p-5 space-y-3">
              <p className="text-sm leading-relaxed text-[#2f3e35] dark:text-[#d0dcd5]">
                Để bảo vệ số điện thoại của phụ huynh và cho phép bạn theo dõi trạng thái lịch hẹn, vui lòng đăng nhập nhanh bằng tài khoản Google trước khi gửi phiếu đăng ký.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={signingIn}
                  className="liquid-glass-accent px-4 py-2 text-xs font-bold rounded-xl disabled:opacity-60 cursor-pointer"
                >
                  {signingIn ? 'Đang mở đăng nhập...' : 'Đăng nhập Google để đặt lịch'}
                </button>
                <a
                  href={SCHOOL_INFO.hotlineHref}
                  className="text-xs font-semibold text-[#48685a] dark:text-[#89bea8] hover:underline"
                >
                  Hoặc gọi ngay {SCHOOL_INFO.hotline}
                </a>
              </div>
              {formError && (
                <p className="text-xs text-[#9f2c22] dark:text-[#f2948a]">{formError}</p>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="parent-name" className="text-xs font-semibold text-[#3f4f46] dark:text-[#bfd0c7]">
                    Họ tên phụ huynh
                  </label>
                  <input
                    id="parent-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    placeholder="Ví dụ: Nguyễn Minh Anh"
                    className="liquid-glass-input w-full px-3.5 py-2 text-sm rounded-xl text-[#1c2621] dark:text-[#eef1ed] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="parent-phone" className="text-xs font-semibold text-[#3f4f46] dark:text-[#bfd0c7]">
                    Số điện thoại liên hệ
                  </label>
                  <input
                    id="parent-phone"
                    type="tel"
                    required
                    minLength={8}
                    maxLength={20}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="090x xxx xxx"
                    className="liquid-glass-input w-full px-3.5 py-2 text-sm rounded-xl text-[#1c2621] dark:text-[#eef1ed] focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="preferred-slot" className="text-xs font-semibold text-[#3f4f46] dark:text-[#bfd0c7]">
                  Khung giờ mong muốn ghé tham quan trường
                </label>
                <select
                  id="preferred-slot"
                  value={preferredSlot}
                  onChange={(e) => setPreferredSlot(e.target.value as PreferredSlot)}
                  className="liquid-glass-input w-full px-3.5 py-2 text-sm rounded-xl text-[#1c2621] dark:text-[#eef1ed] focus:outline-none"
                >
                  {Object.entries(SLOT_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="consultation-note" className="text-xs font-semibold text-[#3f4f46] dark:text-[#bfd0c7]">
                  Lời nhắn thêm cho cô tuyển sinh (tùy chọn)
                </label>
                <textarea
                  id="consultation-note"
                  rows={3}
                  maxLength={400}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={`Ví dụ: Bé nhà mình ${ageMonths} tháng, quan tâm ${tuitionInfo.label} và tuần trải nghiệm làm quen...`}
                  className="liquid-glass-input w-full px-3.5 py-2.5 text-sm rounded-xl text-[#1c2621] dark:text-[#eef1ed] focus:outline-none"
                />
              </div>

              <p className="text-xs text-[#647369] dark:text-[#96a89e]">
                Lớp gợi ý kèm theo phiếu: <strong className="text-[#48685a] dark:text-[#89bea8]">{tuitionInfo.label}</strong> ({ageMonths} tháng)
              </p>

              {formError && (
                <p className="text-xs text-[#9f2c22] dark:text-[#f2948a]">{formError}</p>
              )}

              {submitSuccess && (
                <div className="liquid-glass-soft rounded-xl px-3.5 py-2.5 flex items-center gap-2 text-xs font-semibold text-[#48685a] dark:text-[#9dcab7] animate-gentle-fade">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Đã gửi lịch hẹn thành công! Cô phụ trách tuyển sinh sẽ liên hệ xác nhận sớm nhất.</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="liquid-glass-accent w-full py-2.5 text-sm font-bold rounded-xl disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Đang gửi phiếu đăng ký...' : 'Gửi đăng ký tham quan & tư vấn'}
              </button>
            </form>
          )}

          {/* Submitted Records List (Owner sees own; Admin sees all with status actions) */}
          {user && (
            <div className="pt-3 border-t border-white/55 dark:border-white/10 space-y-2.5">
              <p className="text-xs font-bold text-[#47564d] dark:text-[#a8b8af]">
                {isAdmin
                  ? `Quản lý phiếu đăng ký tư vấn (${records.length})`
                  : `Lịch hẹn bạn đã gửi (${records.length})`}
              </p>
              {loadingRecords ? (
                <p className="text-xs text-[#6c7b72]">Đang tải danh sách lịch hẹn...</p>
              ) : records.length === 0 ? (
                <p className="text-xs text-[#6c7b72] dark:text-[#96a89e]">
                  Chưa có lịch hẹn nào được gửi.
                </p>
              ) : (
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                  {records.map((rec) => (
                    <div
                      key={rec.id}
                      className="liquid-glass-soft rounded-2xl p-3.5 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#18231d] dark:text-[#eef1ed]">
                          {rec.parentName} · <span className="tabular-nums">{rec.phone}</span>
                        </span>
                        <span className="font-bold text-[#48685a] dark:text-[#89bea8]">
                          {STATUS_LABELS[rec.status]}
                        </span>
                      </div>
                      <p className="text-[#56665d] dark:text-[#a5b5ac]">
                        {TUITION_ESTIMATE_CONFIG[rec.recommendedClass].label} · {SLOT_LABELS[rec.preferredSlot]}
                      </p>
                      {rec.note && (
                        <p className="text-[#45544b] dark:text-[#bdcac2] italic">"{rec.note}"</p>
                      )}
                      {isAdmin && rec.status !== 'completed' && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          {(['contacted', 'scheduled', 'completed'] as const).map((nextSt) =>
                            nextSt !== rec.status ? (
                              <button
                                key={nextSt}
                                type="button"
                                onClick={() => handleAdminStatusChange(rec.id, nextSt)}
                                className="liquid-glass-soft px-2.5 py-1 text-[11px] font-semibold rounded-lg text-[#26352d] dark:text-[#dce4df] hover:scale-[1.02] transition-all cursor-pointer"
                              >
                                Chuyển: {STATUS_LABELS[nextSt]}
                              </button>
                            ) : null
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
