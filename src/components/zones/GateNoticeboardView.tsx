import React, { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { ExternalLink, Plus, Trash2, X } from 'lucide-react';
import {
  INITIAL_FACEBOOK_POSTS,
  NEWS_CATEGORY_LABELS,
  SCHOOL_INFO,
  type CampusZone,
  type CuratedNewsPost,
  type NewsCategory,
  type TimeOfDay,
} from '../../data/schoolData';
import {
  db,
  handleFirestoreError,
  isAdminUser,
  OperationType,
} from '../../lib/firebase';

interface GateNoticeboardViewProps {
  zone: CampusZone;
  timeOfDay: TimeOfDay;
  user: User | null;
}

const IMAGE_FILTERS: Record<TimeOfDay, string> = {
  morning: 'brightness(1.01) saturate(0.95)',
  sunset: 'brightness(0.95) saturate(0.98) sepia(0.22) hue-rotate(-6deg)',
};

const FACEBOOK_URL_REGEX = /^https:\/\/(www\.|m\.)?facebook\.com\/.*/;

export function GateNoticeboardView({ zone, timeOfDay, user }: GateNoticeboardViewProps) {
  const [firestorePosts, setFirestorePosts] = useState<CuratedNewsPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<'all' | NewsCategory>('all');
  const [expandedPostId, setExpandedPostId] = useState<string | null>(INITIAL_FACEBOOK_POSTS[0].id);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(zone.hotspots[0]?.id ?? null);
  const [imgFailed, setImgFailed] = useState(false);

  // Admin quick-post modal state
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [category, setCategory] = useState<NewsCategory>('hoat-dong');
  const [facebookUrl, setFacebookUrl] = useState(SCHOOL_INFO.facebookUrl);
  const [publishedLabel, setPublishedLabel] = useState('Cập nhật mới · Fanpage Vườn Trẻ AIP');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isAdmin = isAdminUser(user);

  useEffect(() => {
    let mounted = true;
    async function loadNews() {
      setLoadingPosts(true);
      try {
        const q = query(
          collection(db, 'news_posts'),
          orderBy('createdAt', 'desc'),
          limit(20)
        );
        const snap = await getDocs(q);
        if (!mounted) return;
        const rows: CuratedNewsPost[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            summary: String(data.summary || ''),
            category: (data.category as NewsCategory) || 'hoat-dong',
            facebookUrl: String(data.facebookUrl || SCHOOL_INFO.facebookUrl),
            publishedLabel: String(data.publishedLabel || 'Fanpage Vườn Trẻ AIP'),
          };
        });
        setFirestorePosts(rows);
        if (rows.length > 0) {
          setExpandedPostId(rows[0].id);
        }
      } catch (err) {
        console.error('Could not load news_posts:', err);
      } finally {
        if (mounted) setLoadingPosts(false);
      }
    }
    void loadNews();
    return () => {
      mounted = false;
    };
  }, []);

  const allPosts = [...firestorePosts, ...INITIAL_FACEBOOK_POSTS];
  const filteredPosts =
    selectedCategory === 'all'
      ? allPosts
      : allPosts.filter((p) => p.category === selectedCategory);

  const activeHotspot = zone.hotspots.find((h) => h.id === activeHotspotId) ?? null;

  const handleAddNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setFormError(null);

    const cleanTitle = title.trim();
    const cleanSummary = summary.trim();
    const cleanUrl = facebookUrl.trim();
    const cleanLabel = publishedLabel.trim();

    if (cleanTitle.length < 4 || cleanTitle.length > 120) {
      setFormError('Tiêu đề cần từ 4 đến 120 ký tự.');
      return;
    }
    if (cleanSummary.length < 10 || cleanSummary.length > 600) {
      setFormError('Nội dung tóm tắt cần từ 10 đến 600 ký tự.');
      return;
    }
    if (!FACEBOOK_URL_REGEX.test(cleanUrl) || cleanUrl.length > 300) {
      setFormError('Đường dẫn cần bắt đầu bằng https://facebook.com/ hoặc https://www.facebook.com/');
      return;
    }
    if (cleanLabel.length < 2 || cleanLabel.length > 40) {
      setFormError('Nhãn thời gian cần từ 2 đến 40 ký tự.');
      return;
    }

    setSubmitting(true);
    try {
      const docRef = await addDoc(collection(db, 'news_posts'), {
        authorId: user.uid,
        title: cleanTitle,
        summary: cleanSummary,
        category,
        facebookUrl: cleanUrl,
        publishedLabel: cleanLabel,
        createdAt: serverTimestamp(),
      });
      const created: CuratedNewsPost = {
        id: docRef.id,
        title: cleanTitle,
        summary: cleanSummary,
        category,
        facebookUrl: cleanUrl,
        publishedLabel: cleanLabel,
      };
      setFirestorePosts((prev) => [created, ...prev]);
      setExpandedPostId(docRef.id);
      setTitle('');
      setSummary('');
      setFacebookUrl(SCHOOL_INFO.facebookUrl);
      setShowAddForm(false);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'news_posts');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteNews = async (postId: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'news_posts', postId));
      setFirestorePosts((prev) => prev.filter((p) => p.id !== postId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `news_posts/${postId}`);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* LEFT SIDE: School Noticeboard (Blog sourced from facebook.com/vuontreaip) */}
      <div className="liquid-glass lg:col-span-5 rounded-3xl p-5 space-y-4">
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/55 dark:border-white/10">
          <div>
            <p className="text-xs font-semibold text-[#647369] dark:text-[#96a89e]">
              Bảng tin cổng trường · Nguồn Facebook
            </p>
            <h3 className="text-xl font-serif font-extrabold text-[#18231d] dark:text-[#f2f4ef] mt-0.5 tracking-tight">
              Nhật Ký Vườn Trẻ AIP
            </h3>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="liquid-glass-accent inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl whitespace-nowrap shrink-0 cursor-pointer"
            >
              {showAddForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{showAddForm ? 'Đóng' : 'Đăng tin'}</span>
            </button>
          )}
        </div>

        {/* Admin Quick-Post Form */}
        {showAddForm && isAdmin && (
          <form
            onSubmit={handleAddNews}
            className="liquid-glass-soft rounded-2xl p-4 space-y-3 animate-gentle-fade"
          >
            <p className="text-xs font-bold text-[#48685a] dark:text-[#89bea8]">
              Thêm bài tin dẫn nguồn từ facebook.com/vuontreaip
            </p>
            <input
              type="text"
              required
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tiêu đề bài tin (4 – 120 ký tự)"
              className="liquid-glass-input w-full px-3 py-2 text-sm rounded-xl text-[#1c2621] dark:text-[#eef1ed] focus:outline-none"
            />
            <textarea
              required
              rows={3}
              maxLength={600}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Tóm tắt nội dung từ bài viết Facebook..."
              className="liquid-glass-input w-full px-3 py-2 text-sm rounded-xl text-[#1c2621] dark:text-[#eef1ed] focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as NewsCategory)}
                className="liquid-glass-input px-3 py-2 text-xs rounded-xl text-[#1c2621] dark:text-[#eef1ed] focus:outline-none"
              >
                {Object.entries(NEWS_CATEGORY_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                maxLength={40}
                value={publishedLabel}
                onChange={(e) => setPublishedLabel(e.target.value)}
                placeholder="Nhãn thời gian"
                className="liquid-glass-input px-3 py-2 text-xs rounded-xl text-[#1c2621] dark:text-[#eef1ed] focus:outline-none"
              />
            </div>
            <input
              type="url"
              required
              maxLength={300}
              value={facebookUrl}
              onChange={(e) => setFacebookUrl(e.target.value)}
              placeholder="https://www.facebook.com/vuontreaip/..."
              className="liquid-glass-input w-full px-3 py-2 text-xs rounded-xl text-[#1c2621] dark:text-[#eef1ed] focus:outline-none"
            />
            {formError && (
              <p className="text-xs text-[#9f2c22] dark:text-[#f2948a]">{formError}</p>
            )}
            <button
              type="submit"
              disabled={submitting}
              className="liquid-glass-accent w-full py-2 text-xs font-bold rounded-xl disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Đang đăng lên bảng tin...' : 'Ghim lên bảng tin cổng trường'}
            </button>
          </form>
        )}

        {/* Category Filter Tabs */}
        <div className="liquid-glass-track inline-flex items-center gap-1 p-1 rounded-2xl overflow-x-auto max-w-full">
          {(
            [
              { id: 'all', label: 'Tất cả' },
              { id: 'tuyen-sinh', label: 'Tuyển sinh' },
              { id: 'hoat-dong', label: 'Hoạt động' },
              { id: 'su-kien', label: 'Sự kiện' },
              { id: 'phu-huynh', label: 'Phụ huynh' },
            ] as const
          ).map((tab) => {
            const active = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-2.5 py-1.5 text-xs font-semibold rounded-xl transition-all duration-300 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'liquid-glass-accent'
                    : 'text-[#4a5950] dark:text-[#b1c0b8] hover:bg-white/40 dark:hover:bg-white/8'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Noticeboard News List */}
        {loadingPosts ? (
          <div className="space-y-3 py-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="liquid-glass-soft h-20 rounded-2xl animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div
            key={selectedCategory}
            className="space-y-3 max-h-[430px] overflow-y-auto pr-1 animate-gentle-fade"
          >
            {filteredPosts.map((post) => {
              const isExpanded = expandedPostId === post.id;
              return (
                <article
                  key={post.id}
                  className={`rounded-2xl p-4 transition-all duration-300 ${
                    isExpanded
                      ? 'liquid-glass ring-1 ring-[#48685a]/35 dark:ring-[#89bea8]/40'
                      : 'liquid-glass-soft hover:scale-[1.01]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                    className="w-full text-left cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#6a7970] dark:text-[#96a89e]">
                      <span>
                        {NEWS_CATEGORY_LABELS[post.category]} · {post.publishedLabel}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-[#253029] dark:text-[#f0f3ee] leading-snug mt-1">
                      {post.title}
                    </h4>
                  </button>

                  {isExpanded && (
                    <div className="mt-2.5 pt-2.5 border-t border-white/50 dark:border-white/10 space-y-3 animate-gentle-fade">
                      <p className="text-sm leading-relaxed text-[#3f4f46] dark:text-[#c5d1ca]">
                        {post.summary}
                      </p>
                      <div className="flex items-center justify-between gap-3">
                        <a
                          href={post.facebookUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#48685a] dark:text-[#89bea8] hover:underline"
                        >
                          <span>Đọc bài gốc trên Facebook</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                        {isAdmin && !post.isDefaultSeed && (
                          <button
                            type="button"
                            onClick={() => handleDeleteNews(post.id)}
                            className="inline-flex items-center gap-1 text-xs text-[#9f2c22] dark:text-[#f2948a] hover:underline cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Xóa</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <div className="pt-2 border-t border-white/55 dark:border-white/10 flex items-center justify-between gap-2 text-xs text-[#5d6c63] dark:text-[#96a89e]">
          <span>Nguồn: facebook.com/vuontreaip</span>
          <a
            href={SCHOOL_INFO.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-bold text-[#48685a] dark:text-[#89bea8] hover:underline whitespace-nowrap"
          >
            <span>Mở Fanpage</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* RIGHT SIDE: Interactive Steiner Watercolor Gate Illustration + Story Hotspots */}
      <div className="lg:col-span-7 space-y-4">
        <div className="relative aspect-[16/9] rounded-3xl overflow-hidden ring-1 ring-white/60 dark:ring-white/15 shadow-lg bg-[#e5e3d7] dark:bg-[#132026]">
          {!imgFailed ? (
            <img
              src={zone.modalImage || zone.image}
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

          {/* Interactive Gate Hotspots */}
          {zone.hotspots.map((spot) => {
            const selected = activeHotspotId === spot.id;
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

        {/* Selected Hotspot Story Card */}
        {activeHotspot && (
          <div
            key={activeHotspot.id}
            className="liquid-glass-soft rounded-2xl p-4 space-y-1 animate-gentle-fade"
          >
            <p className="text-xs font-semibold text-[#647369] dark:text-[#96a89e]">
              Điểm chạm tại cổng trường · {activeHotspot.label}
            </p>
            <p className="text-sm leading-relaxed text-[#24322a] dark:text-[#dce4df]">
              {activeHotspot.story}
            </p>
            {activeHotspot.detail && (
              <p className="text-xs text-[#48685a] dark:text-[#89bea8] font-bold pt-0.5">
                {activeHotspot.detail}
              </p>
            )}
          </div>
        )}

        {/* School Welcome Note */}
        <div className="space-y-2 pt-1">
          <p className="text-sm leading-relaxed text-[#38473e] dark:text-[#c5d1ca]">
            {zone.intro}
          </p>
          <p className="text-xs text-[#647369] dark:text-[#96a89e]">
            Địa chỉ: {SCHOOL_INFO.address} · Giờ đón trẻ: {SCHOOL_INFO.hoursLabel}
          </p>
        </div>
      </div>
    </div>
  );
}
