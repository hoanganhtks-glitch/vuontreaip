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
import { BookOpen, Trash2 } from 'lucide-react';
import {
  CAMPUS_ZONES,
  TIME_MODES,
  type TimeOfDay,
  type ZoneId,
} from '../data/schoolData';
import {
  db,
  handleFirestoreError,
  isAdminUser,
  OperationType,
  signInWithGoogle,
} from '../lib/firebase';

interface GuestbookSectionProps {
  user: User | null;
  timeOfDay: TimeOfDay;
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

export function GuestbookSection({ user, timeOfDay }: GuestbookSectionProps) {
  const [entries, setEntries] = useState<GuestbookRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterSpot, setFilterSpot] = useState<'all' | ZoneId>('all');

  const [authorName, setAuthorName] = useState(user?.displayName || '');
  const [favoriteSpot, setFavoriteSpot] = useState<ZoneId>('san-choi');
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
      limit(30)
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
            favoriteSpot: (data.favoriteSpot as ZoneId) || 'cong-truong',
            visitTime: data.visitTime === 'morning' ? 'morning' : 'sunset',
            createdAt: (data.createdAt as Timestamp | null) ?? null,
          };
        });
        setEntries(list);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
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

  const handleSubmit = async (e: React.FormEvent) => {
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

  const handleDelete = async (entryId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'guestbook_entries', entryId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `guestbook_entries/${entryId}`);
    }
  };

  const getSpotLabel = (id: ZoneId): string =>
    CAMPUS_ZONES.find((z) => z.id === id)?.shortLabel || 'Vườn Trẻ AIP';

  const visibleEntries =
    filterSpot === 'all'
      ? entries
      : entries.filter((item) => item.favoriteSpot === filterSpot);

  return (
    <section
      id="so-luu-but"
      className="py-16 px-4 sm:px-6 lg:px-10"
    >
      <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Guestbook Intro & Write Form */}
        <div className="lg:col-span-5 space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#647369] dark:text-[#96a89e]">
              Sổ lưu bút trực tuyến · Dành cho phụ huynh & khách ghé thăm
            </p>
            <h2 className="text-2xl sm:text-3xl font-serif font-extrabold text-[#18231d] dark:text-[#f2f4ef] text-balance tracking-tight">
              Gửi lại một dòng kỷ niệm cho khu vườn nhỏ
            </h2>
            <p className="text-sm leading-relaxed text-[#49584f] dark:text-[#b2c1b9]">
              Sau khi dạo một vòng qua các lớp học và sân vườn của Vườn Trẻ AIP, mời ba mẹ và các bạn chia sẻ cảm nhận hoặc lời chúc gửi đến các cô giáo và các bé.
            </p>
          </div>

          <div className="liquid-glass rounded-3xl p-6 space-y-4">
            {!user ? (
              <div className="space-y-3.5">
                <p className="text-sm leading-relaxed text-[#35443b] dark:text-[#c7d3cc]">
                  Mọi người đều có thể đọc Sổ lưu bút tự do. Để viết lời nhắn mới (và giữ quyền xóa lời nhắn của mình), vui lòng đăng nhập nhanh bằng Google.
                </p>
                <button
                  type="button"
                  onClick={handleSignIn}
                  disabled={signingIn}
                  className="liquid-glass-accent px-4 py-2.5 text-xs font-bold rounded-xl disabled:opacity-60 cursor-pointer"
                >
                  {signingIn ? 'Đang mở đăng nhập...' : 'Đăng nhập Google để viết lưu bút'}
                </button>
                {formError && (
                  <p className="text-xs text-[#9f2c22] dark:text-[#f2948a]">{formError}</p>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="space-y-1">
                  <label htmlFor="gb-name" className="text-xs font-semibold text-[#3f4f46] dark:text-[#bfd0c7]">
                    Tên của bạn
                  </label>
                  <input
                    id="gb-name"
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
                  <label htmlFor="gb-spot" className="text-xs font-semibold text-[#3f4f46] dark:text-[#bfd0c7]">
                    Góc trường bạn thích nhất
                  </label>
                  <select
                    id="gb-spot"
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
                    <label htmlFor="gb-message" className="font-semibold text-[#3f4f46] dark:text-[#bfd0c7]">
                      Lời nhắn gửi Vườn Trẻ AIP
                    </label>
                    <span className="text-[#6c7b72] dark:text-[#96a89e] tabular-nums">
                      {message.length}/400
                    </span>
                  </div>
                  <textarea
                    id="gb-message"
                    required
                    rows={3}
                    minLength={2}
                    maxLength={400}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Viết vài dòng cảm nhận về ngôi trường, các lớp học hay lời chúc gửi các bé..."
                    className="liquid-glass-input w-full px-3.5 py-2.5 text-sm rounded-xl text-[#1c2621] dark:text-[#eef1ed] focus:outline-none"
                  />
                </div>

                <p className="text-xs text-[#647369] dark:text-[#96a89e]">
                  Thời khắc ghé thăm hiện tại: {TIME_MODES[timeOfDay].label}
                </p>

                {formError && (
                  <p className="text-xs text-[#9f2c22] dark:text-[#f2948a]">{formError}</p>
                )}
                {submittedNote && (
                  <p className="text-xs font-semibold text-[#48685a] dark:text-[#89bea8] animate-gentle-fade">
                    Cảm ơn bạn đã ghi lại một trang lưu bút ấm áp cho Vườn Trẻ AIP.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="liquid-glass-accent w-full py-2.5 text-sm font-bold rounded-xl disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Đang lưu trang lưu bút...' : 'Gửi vào Sổ lưu bút'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right Column: Live Community Guestbook Wall */}
        <div className="lg:col-span-7 space-y-4">
          {/* Liquid Glass Filter Bar */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="liquid-glass-track inline-flex items-center gap-1 p-1 rounded-2xl overflow-x-auto max-w-full">
              <button
                type="button"
                onClick={() => setFilterSpot('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
                  filterSpot === 'all'
                    ? 'liquid-glass-accent'
                    : 'text-[#4b5a51] dark:text-[#b4c2ba] hover:bg-white/40 dark:hover:bg-white/8'
                }`}
              >
                Tất cả ({entries.length})
              </button>
              {CAMPUS_ZONES.map((z) => (
                <button
                  key={`filter-${z.id}`}
                  type="button"
                  onClick={() => setFilterSpot(z.id)}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded-xl transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
                    filterSpot === z.id
                      ? 'liquid-glass-accent'
                      : 'text-[#4b5a51] dark:text-[#b4c2ba] hover:bg-white/40 dark:hover:bg-white/8'
                  }`}
                >
                  {z.shortLabel}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="liquid-glass-soft h-32 rounded-2xl animate-pulse"
                />
              ))}
            </div>
          ) : visibleEntries.length === 0 ? (
            <div
              key={`empty-${filterSpot}`}
              className="liquid-glass-soft rounded-3xl p-8 text-center space-y-2 animate-gentle-fade"
            >
              <BookOpen className="w-6 h-6 mx-auto text-[#647369] dark:text-[#8fa399]" aria-hidden="true" />
              <p className="font-serif font-bold text-lg text-[#18231d] dark:text-[#f2f4ef]">
                Trang lưu bút đang chờ những dòng chữ đầu tiên
              </p>
              <p className="text-xs text-[#5d6c63] dark:text-[#98a9a0]">
                {filterSpot === 'all'
                  ? 'Hãy là người đầu tiên gửi lời chào đến Vườn Trẻ AIP.'
                  : 'Chưa có lời nhắn nào nhắc riêng khu vực này. Bạn có thể chọn "Tất cả" hoặc viết lời nhắn mới.'}
              </p>
            </div>
          ) : (
            <div
              key={`list-${filterSpot}`}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-gentle-fade"
            >
              {visibleEntries.map((entry) => {
                const canDelete = Boolean(
                  user && (user.uid === entry.authorId || isAdmin)
                );
                return (
                  <article
                    key={entry.id}
                    className="liquid-glass-soft rounded-2xl p-5 flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-all duration-300"
                  >
                    <p className="text-sm leading-relaxed text-[#223028] dark:text-[#dce4df] whitespace-pre-line">
                      “{entry.message}”
                    </p>
                    <div className="pt-3 border-t border-white/50 dark:border-white/10 flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18231d] dark:text-[#f0f3ee] truncate">
                          {entry.authorName}
                        </p>
                        <p className="text-[11px] text-[#647369] dark:text-[#96a89e] truncate">
                          Thích: {getSpotLabel(entry.favoriteSpot)} · {TIME_MODES[entry.visitTime]?.shortLabel || 'Sáng sớm'} · {formatDateLabel(entry.createdAt)}
                        </p>
                      </div>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDelete(entry.id)}
                          aria-label="Xóa lời nhắn của bạn"
                          className="p-1.5 rounded-lg text-[#7e8c83] hover:text-[#9f2c22] dark:hover:text-[#f2948a] transition-colors shrink-0 cursor-pointer"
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
    </section>
  );
}
