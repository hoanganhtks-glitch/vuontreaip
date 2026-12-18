import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { ArrowRight, BookOpen, CalendarDays, Palette, Trash2 } from 'lucide-react';
import {
  CAMPUS_ZONES,
  SCHOOL_EVENTS,
  STUDENT_ARTWORKS,
  TIME_MODES,
  type CampusZone,
  type StudentArtwork,
  type TimeOfDay,
  type ZoneId,
} from '../../data/schoolData';
import {
  db,
  handleFirestoreError,
  isAdminUser,
  OperationType,
  signInWithGoogle,
} from '../../lib/firebase';

interface ExhibitionEventsViewProps {
  zone: CampusZone;
  timeOfDay: TimeOfDay;
  user: User | null;
  onRegisterEventInterest: (eventTitle: string) => void;
}

interface GuestbookRecord {
  id: string;
  authorId: string;
  authorName: string;
  message: string;
  favoriteSpot: ZoneId;
  visitTime: TimeOfDay;
  createdAt?: Timestamp | null;
}

const IMAGE_FILTERS: Record<TimeOfDay, string> = {
  morning: 'brightness(1.01) saturate(0.95)',
  sunset: 'brightness(0.95) saturate(0.98) sepia(0.22)',
};

function formatDateLabel(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Vừa gửi';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(ts.toDate());
  } catch {
    return 'Vừa gửi';
  }
}

function ArtworkMotifSvg({ artwork }: { artwork: StudentArtwork }) {
  const [c1, c2, c3] = artwork.palette;
  return (
    <svg
      viewBox="0 0 240 150"
      role="img"
      aria-label={`Minh họa phong cách màu nước cho tác phẩm ${artwork.title}`}
      className="w-full h-36 rounded-lg border border-[#e5ded0] dark:border-[#2a3940]"
    >
      <rect width="240" height="150" fill={c3} />
      <circle cx="195" cy="36" r="46" fill={c1} opacity="0.22" />
      <circle cx="48" cy="126" r="56" fill={c2} opacity="0.18" />
      {artwork.motif === 'sun' && (
        <>
          <circle cx="120" cy="64" r="26" fill={c1} opacity="0.88" />
          <path d="M20 122 Q 120 82 220 122 L 220 150 L 20 150 Z" fill={c2} opacity="0.72" />
        </>
      )}
      {artwork.motif === 'leaf' && (
        <>
          <path d="M62 114 C 78 46, 152 30, 182 46 C 166 106, 114 126, 62 114 Z" fill={c1} opacity="0.85" />
          <path d="M68 110 Q 122 80 172 52" stroke={c2} strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      )}
      {artwork.motif === 'house' && (
        <>
          <polygon points="120,34 68,78 172,78" fill={c1} opacity="0.88" />
          <rect x="82" y="78" width="76" height="48" rx="4" fill={c2} opacity="0.82" />
          <rect x="108" y="94" width="24" height="32" rx="3" fill={c3} />
        </>
      )}
      {artwork.motif === 'stream' && (
        <>
          <path d="M0 90 Q 60 66 120 88 T 240 82 L 240 150 L 0 150 Z" fill={c1} opacity="0.7" />
          <path d="M0 112 Q 70 94 140 112 T 240 106 L 240 150 L 0 150 Z" fill={c2} opacity="0.58" />
        </>
      )}
      {artwork.motif === 'lantern' && (
        <>
          <line x1="120" y1="0" x2="120" y2="38" stroke={c2} strokeWidth="2" />
          <polygon
            points="120,36 131,64 160,64 137,82 146,110 120,93 94,110 103,82 80,64 109,64"
            fill={c1}
            opacity="0.9"
          />
        </>
      )}
      {artwork.motif === 'flower' && (
        <>
          <circle cx="120" cy="64" r="14" fill={c1} />
          <circle cx="120" cy="40" r="11" fill={c2} opacity="0.7" />
          <circle cx="143" cy="57" r="11" fill={c2} opacity="0.7" />
          <circle cx="134" cy="84" r="11" fill={c2} opacity="0.7" />
          <circle cx="106" cy="84" r="11" fill={c2} opacity="0.7" />
          <circle cx="97" cy="57" r="11" fill={c2} opacity="0.7" />
          <line x1="120" y1="90" x2="120" y2="136" stroke={c2} strokeWidth="3" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export function ExhibitionEventsView({
  zone,
  timeOfDay,
  user,
  onRegisterEventInterest,
}: ExhibitionEventsViewProps) {
  const [activeTab, setActiveTab] = useState<'trung-bay' | 'luu-but' | 'su-kien'>('trung-bay');
  const [artFilter, setArtFilter] = useState<'all' | 'mau-nuoc' | 'sap-ong' | 'thu-cong'>('all');
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(zone.hotspots[0]?.id ?? null);
  const [imgFailed, setImgFailed] = useState(false);

  // Embedded Live Guestbook state inside Khu Lưu Bút & Kỷ Niệm
  const [entries, setEntries] = useState<GuestbookRecord[]>([]);
  const [loadingGuestbook, setLoadingGuestbook] = useState(true);
  const [authorName, setAuthorName] = useState(user?.displayName || '');
  const [favoriteSpot, setFavoriteSpot] = useState<ZoneId>('trung-bay');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedNote, setSubmittedNote] = useState(false);

  const isAdmin = isAdminUser(user);

  useEffect(() => {
    if (user?.displayName && !authorName) {
      setAuthorName(user.displayName);
    }
  }, [user, authorName]);

  useEffect(() => {
    const path = 'guestbook_entries';
    const liveQuery = query(
      collection(db, path),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const unsubscribe = onSnapshot(
      liveQuery,
      (snapshot) => {
        const list: GuestbookRecord[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            authorId: String(data.authorId || ''),
            authorName: String(data.authorName || 'Khách ghé thăm'),
            message: String(data.message || ''),
            favoriteSpot: (data.favoriteSpot as ZoneId) || 'trung-bay',
            visitTime: data.visitTime === 'morning' ? 'morning' : 'sunset',
            createdAt: (data.createdAt as Timestamp | null) ?? null,
          };
        });
        setEntries(list);
        setLoadingGuestbook(false);
      },
      (error) => {
        setLoadingGuestbook(false);
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
    return unsubscribe;
  }, []);

  const handleSignIn = async () => {
    setSigningIn(true);
    setFormError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error(err);
      setFormError('Không thể mở cửa sổ đăng nhập Google lúc này.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSubmitGuestbook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setFormError(null);
    setSubmittedNote(false);

    const cleanName = authorName.trim();
    const cleanMsg = message.trim();

    if (cleanName.length < 1 || cleanName.length > 60) {
      setFormError('Tên hiển thị cần từ 1 đến 60 ký tự.');
      return;
    }
    if (cleanMsg.length < 2 || cleanMsg.length > 400) {
      setFormError('Lời nhắn lưu bút cần từ 2 đến 400 ký tự.');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'guestbook_entries'), {
        authorId: user.uid,
        authorName: cleanName,
        message: cleanMsg,
        favoriteSpot,
        visitTime: timeOfDay,
        createdAt: serverTimestamp(),
      });
      setMessage('');
      setSubmittedNote(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'guestbook_entries');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEntry = async (entryId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'guestbook_entries', entryId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `guestbook_entries/${entryId}`);
    }
  };

  const getSpotLabel = (id: ZoneId): string =>
    CAMPUS_ZONES.find((z) => z.id === id)?.shortLabel || 'Vườn Trẻ AIP';

  const activeHotspot =
    zone.hotspots.find((h) => h.id === activeHotspotId) ?? zone.hotspots[0] ?? null;

  const filteredArtworks =
    artFilter === 'all'
      ? STUDENT_ARTWORKS
      : STUDENT_ARTWORKS.filter((a) => a.category === artFilter);

  return (
    <div className="space-y-6">
      {/* Top Panorama & Story */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <div className="relative aspect-[16/9] rounded-3xl overflow-hidden ring-1 ring-white/60 dark:ring-white/15 shadow-lg bg-[#e5dfd2] dark:bg-[#142026]">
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
                  onClick={() => {
                    setActiveHotspotId(spot.id);
                    if (spot.id === 'memory-guestbook-table') {
                      setActiveTab('luu-but');
                    } else if (spot.id === 'memory-easel' || spot.id === 'memory-fence-gallery') {
                      setActiveTab('trung-bay');
                    }
                  }}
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
                      selected ? 'liquid-glass-accent' : 'liquid-glass-media-light text-[#253029]'
                    }`}
                  >
                    {spot.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <p className="text-sm leading-relaxed text-[#38473e] dark:text-[#c5d1ca]">
            {zone.intro}
          </p>
          {activeHotspot && (
            <div
              key={activeHotspot.id}
              className="liquid-glass-soft rounded-2xl p-4 space-y-1 animate-gentle-fade"
            >
              <p className="text-xs font-semibold text-[#647369] dark:text-[#96a89e]">
                Điểm chạm Khu Lưu bút & Kỷ niệm · {activeHotspot.label}
              </p>
              <p className="text-sm leading-relaxed text-[#24322a] dark:text-[#dce4df]">
                {activeHotspot.story}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 3-Tab Switcher: Sản phẩm của con · Sổ lưu bút & Kỷ niệm · Hoạt động & Sự kiện */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/55 dark:border-white/10">
        <div className="liquid-glass-track inline-flex items-center gap-1 p-1 rounded-2xl max-w-full overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('trung-bay')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'trung-bay'
                ? 'liquid-glass-accent'
                : 'text-[#4c5b52] dark:text-[#b4c2ba] hover:bg-white/40 dark:hover:bg-white/8'
            }`}
          >
            <Palette className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sản phẩm trưng bày của con</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('luu-but')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'luu-but'
                ? 'liquid-glass-accent'
                : 'text-[#4c5b52] dark:text-[#b4c2ba] hover:bg-white/40 dark:hover:bg-white/8'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sổ lưu bút & Kỷ niệm ({entries.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('su-kien')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'su-kien'
                ? 'liquid-glass-accent'
                : 'text-[#4c5b52] dark:text-[#b4c2ba] hover:bg-white/40 dark:hover:bg-white/8'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Hoạt động & Sự kiện trường</span>
          </button>
        </div>

        {activeTab === 'trung-bay' && (
          <div className="liquid-glass-track inline-flex items-center gap-1 p-1 rounded-xl overflow-x-auto max-w-full">
            {(
              [
                { id: 'all', label: 'Tất cả' },
                { id: 'mau-nuoc', label: 'Màu nước' },
                { id: 'sap-ong', label: 'Sáp ong & Đất sét' },
                { id: 'thu-cong', label: 'Thủ công thiên nhiên' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setArtFilter(f.id)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all duration-300 whitespace-nowrap cursor-pointer ${
                  artFilter === f.id
                    ? 'liquid-glass-accent'
                    : 'text-[#4c5b52] dark:text-[#b4c2ba] hover:bg-white/40 dark:hover:bg-white/8'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tab Content with smooth gentle fade */}
      {activeTab === 'trung-bay' && (
        <div
          key={`art-${artFilter}`}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-gentle-fade"
        >
          {filteredArtworks.map((art) => (
            <article
              key={art.id}
              className="liquid-glass-soft rounded-2xl p-4 space-y-3 hover:-translate-y-0.5 transition-all duration-300"
            >
              <ArtworkMotifSvg artwork={art} />
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#647369] dark:text-[#96a89e]">
                  {art.categoryLabel} · {art.className}
                </p>
                <h4 className="text-base font-serif font-extrabold text-[#18231d] dark:text-[#f2f4ef]">
                  {art.title}
                </h4>
                <p className="text-xs font-bold text-[#48685a] dark:text-[#89bea8]">
                  {art.studentLabel}
                </p>
                <p className="text-xs leading-relaxed text-[#48574e] dark:text-[#b9c6bf] pt-1">
                  {art.story}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeTab === 'luu-but' && (
        <div
          key="tab-luu-but"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-gentle-fade"
        >
          {/* Write Guestbook Form */}
          <div className="liquid-glass lg:col-span-5 rounded-3xl p-5 space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#647369] dark:text-[#96a89e]">
                Bàn Sổ lưu bút trực tuyến
              </p>
              <h4 className="text-lg font-serif font-extrabold text-[#18231d] dark:text-[#f2f4ef]">
                Gửi lời nhắn kỷ niệm cho cô & bé
              </h4>
            </div>

            {!user ? (
              <div className="space-y-3">
                <p className="text-sm leading-relaxed text-[#35443b] dark:text-[#c7d3cc]">
                  Đăng nhập nhanh bằng Google để ghi lại một trang lưu bút tại góc kỷ niệm của Vườn Trẻ AIP.
                </p>
                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={signingIn}
                  className="liquid-glass-accent px-4 py-2 text-xs font-bold rounded-xl disabled:opacity-60 cursor-pointer"
                >
                  {signingIn ? 'Đang mở đăng nhập...' : 'Đăng nhập Google để viết lưu bút'}
                </button>
                {formError && (
                  <p className="text-xs text-[#9f2c22] dark:text-[#f2948a]">{formError}</p>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmitGuestbook} className="space-y-3">
                <div className="space-y-1">
                  <label htmlFor="modal-gb-name" className="text-xs font-semibold text-[#3f4f46] dark:text-[#bfd0c7]">
                    Tên của bạn
                  </label>
                  <input
                    id="modal-gb-name"
                    type="text"
                    required
                    minLength={1}
                    maxLength={60}
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Ví dụ: Mẹ bé Bông"
                    className="liquid-glass-input w-full px-3.5 py-2 text-sm rounded-xl text-[#1c2621] dark:text-[#eef1ed] focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="modal-gb-spot" className="text-xs font-semibold text-[#3f4f46] dark:text-[#bfd0c7]">
                    Khu vực bạn ấn tượng nhất
                  </label>
                  <select
                    id="modal-gb-spot"
                    value={favoriteSpot}
                    onChange={(e) => setFavoriteSpot(e.target.value as ZoneId)}
                    className="liquid-glass-input w-full px-3.5 py-2 text-sm rounded-xl text-[#1c2621] dark:text-[#eef1ed] focus:outline-none"
                  >
                    {CAMPUS_ZONES.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.order}. {z.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="modal-gb-msg" className="font-semibold text-[#3f4f46] dark:text-[#bfd0c7]">
                      Lời nhắn kỷ niệm
                    </label>
                    <span className="text-[#6c7b72] dark:text-[#96a89e] tabular-nums">
                      {message.length}/400
                    </span>
                  </div>
                  <textarea
                    id="modal-gb-msg"
                    required
                    rows={3}
                    minLength={2}
                    maxLength={400}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ghi lại cảm nhận sau khi ghé thăm tranh của bé và khu vườn AIP..."
                    className="liquid-glass-input w-full px-3.5 py-2 text-sm rounded-xl text-[#1c2621] dark:text-[#eef1ed] focus:outline-none"
                  />
                </div>

                {formError && (
                  <p className="text-xs text-[#9f2c22] dark:text-[#f2948a]">{formError}</p>
                )}
                {submittedNote && (
                  <p className="text-xs font-semibold text-[#48685a] dark:text-[#89bea8] animate-gentle-fade">
                    Đã lưu trang lưu bút của bạn vào Khu Kỷ niệm.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="liquid-glass-accent w-full py-2.5 text-xs font-bold rounded-xl disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Đang gửi lưu bút...' : 'Gửi lời nhắn vào Sổ lưu bút'}
                </button>
              </form>
            )}
          </div>

          {/* Live Guestbook Entries */}
          <div className="lg:col-span-7 space-y-3">
            {loadingGuestbook ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="liquid-glass-soft h-28 rounded-2xl animate-pulse"
                  />
                ))}
              </div>
            ) : entries.length === 0 ? (
              <div className="liquid-glass-soft rounded-2xl p-6 text-center space-y-1.5">
                <p className="font-serif font-bold text-base text-[#18231d] dark:text-[#f2f4ef]">
                  Trang lưu bút đang chờ dòng chữ đầu tiên
                </p>
                <p className="text-xs text-[#5d6c63] dark:text-[#98a9a0]">
                  Hãy gửi lại một lời chào ấm áp cho các cô và các bé Vườn Trẻ AIP nhé.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
                {entries.map((entry) => {
                  const canDelete = Boolean(
                    user && (user.uid === entry.authorId || isAdmin)
                  );
                  return (
                    <article
                      key={entry.id}
                      className="liquid-glass-soft rounded-2xl p-4 flex flex-col justify-between gap-3"
                    >
                      <p className="text-sm leading-relaxed text-[#223028] dark:text-[#dce4df] whitespace-pre-line">
                        “{entry.message}”
                      </p>
                      <div className="pt-2.5 border-t border-white/50 dark:border-white/10 flex items-end justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#18231d] dark:text-[#f0f3ee] truncate">
                            {entry.authorName}
                          </p>
                          <p className="text-[11px] text-[#647369] dark:text-[#96a89e] truncate">
                            {getSpotLabel(entry.favoriteSpot)} · {TIME_MODES[entry.visitTime]?.shortLabel || 'Sáng sớm'} · {formatDateLabel(entry.createdAt)}
                          </p>
                        </div>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDeleteEntry(entry.id)}
                            aria-label="Xóa lời nhắn của bạn"
                            className="p-1 rounded-lg text-[#7e8c83] hover:text-[#9f2c22] dark:hover:text-[#f2948a] transition-colors shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'su-kien' && (
        <div
          key="tab-su-kien"
          className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-gentle-fade"
        >
          {SCHOOL_EVENTS.map((evt) => (
            <article
              key={evt.id}
              className="liquid-glass-soft rounded-2xl p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-all duration-300"
            >
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#647369] dark:text-[#96a89e]">
                  {evt.category} · {evt.seasonLabel}
                </p>
                <h4 className="text-lg font-serif font-extrabold text-[#18231d] dark:text-[#f2f4ef]">
                  {evt.title}
                </h4>
                <p className="text-sm leading-relaxed text-[#3e4e45] dark:text-[#c2cfc8]">
                  {evt.summary}
                </p>
                <ul className="pt-1 space-y-1 text-xs text-[#55645b] dark:text-[#a8b8af]">
                  {evt.highlights.map((h) => (
                    <li key={h}>• {h}</li>
                  ))}
                </ul>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onRegisterEventInterest(evt.title)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#48685a] dark:text-[#89bea8] hover:underline cursor-pointer"
                >
                  <span>Nhận thông tin khi mở đợt kế tiếp</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
