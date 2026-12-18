import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ExternalLink, LogOut } from 'lucide-react';
import {
  getAutoTimeOfDay,
  SCHOOL_INFO,
  type TimeOfDay,
  type WalkthroughNodeId,
  type ZoneId,
} from './data/schoolData';
import { auth, signInWithGoogle, signOutUser } from './lib/firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CampusMapStage } from './components/CampusMapStage';
import { CampusDirectorySection } from './components/CampusDirectorySection';
import { GuestbookSection } from './components/GuestbookSection';
import { ZoneExplorerModal } from './components/ZoneExplorerModal';
import { AmbientSoundControl } from './components/AmbientSoundControl';
import { useAmbientAudio } from './hooks/useAmbientAudio';

const VISITED_STORAGE_KEY = 'vuon_tre_aip_visited_stops_v1';

function loadVisitedFromStorage(): ZoneId[] {
  try {
    const raw = window.localStorage.getItem(VISITED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ZoneId[]) : [];
  } catch {
    return [];
  }
}

function SchoolTourApp() {
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(() => getAutoTimeOfDay());
  const [isManualTimeOverride, setIsManualTimeOverride] = useState(false);
  const [currentNodeId, setCurrentNodeId] = useState<WalkthroughNodeId>('cong-truong');
  const [activeZoneId, setActiveZoneId] = useState<ZoneId | null>(null);
  const [visitedIds, setVisitedIds] = useState<ZoneId[]>(loadVisitedFromStorage);
  const [preselectedClass, setPreselectedClass] = useState<
    'lop-vung' | 'lop-nang' | 'lop-thanh' | null
  >(null);
  const [preselectedNote, setPreselectedNote] = useState<string>('');

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const ambientAudio = useAmbientAudio(timeOfDay);

  // Ensure light warm Steiner palette is always active (night mode removed)
  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  // Automatic real-time lighting sync: 06:00-19:00 Sáng sớm, 19:00-06:00 Hoàng hôn
  useEffect(() => {
    if (isManualTimeOverride) return undefined;
    const syncClock = () => {
      setTimeOfDay(getAutoTimeOfDay());
    };
    syncClock();
    const intervalId = window.setInterval(syncClock, 60_000);
    return () => window.clearInterval(intervalId);
  }, [isManualTimeOverride]);

  const handleManualTimeChange = (mode: TimeOfDay) => {
    setIsManualTimeOverride(true);
    setTimeOfDay(mode);
  };

  const handleRestoreAutoTime = () => {
    setIsManualTimeOverride(false);
    setTimeOfDay(getAutoTimeOfDay());
  };

  // Auth readiness listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Persist visited stops locally
  useEffect(() => {
    try {
      window.localStorage.setItem(VISITED_STORAGE_KEY, JSON.stringify(visitedIds));
    } catch {
      // ignore quota/private mode errors
    }
  }, [visitedIds]);

  const handleWalkToNode = (nodeId: WalkthroughNodeId) => {
    setCurrentNodeId(nodeId);
    if (nodeId !== 'sanh-chinh') {
      setVisitedIds((prev) => (prev.includes(nodeId) ? prev : [...prev, nodeId]));
    }
  };

  const handleSelectZone = (zoneId: ZoneId) => {
    setCurrentNodeId(zoneId);
    setActiveZoneId(zoneId);
    setVisitedIds((prev) => (prev.includes(zoneId) ? prev : [...prev, zoneId]));
  };

  const handleBookForClass = (classId: 'lop-vung' | 'lop-nang' | 'lop-thanh') => {
    setPreselectedClass(classId);
    setPreselectedNote('');
    handleSelectZone('van-phong');
  };

  const handleRegisterEventInterest = (eventTitle: string) => {
    setPreselectedNote(`Phụ huynh quan tâm đăng ký thông tin sự kiện: ${eventTitle}`);
    handleSelectZone('van-phong');
  };

  return (
    <div className="min-h-screen flex flex-col text-[#26322b] transition-colors duration-500">
      {/* Strict 3-Zone Floating Liquid Glass Top Navigation Bar */}
      <header className="sticky top-0 z-30 px-4 sm:px-6 lg:px-10 pt-3">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-7 h-15 rounded-2xl liquid-glass flex items-center justify-between gap-8 transition-all duration-300">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#ban-do"
            className="text-lg sm:text-xl font-extrabold tracking-tight text-[#253029] whitespace-nowrap shrink-0"
          >
            {SCHOOL_INFO.name}
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#4e5e55]"
          >
            <a
              href="#ban-do"
              className="hover:text-[#48685a] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              Tham quan
            </a>
            <a
              href="#cac-khu-vuc"
              className="hover:text-[#48685a] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              Các khu vực
            </a>
            <a
              href="#hoc-phi"
              className="hover:text-[#48685a] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              Học phí
            </a>
            <a
              href="#so-luu-but"
              className="hover:text-[#48685a] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              Sổ lưu bút
            </a>
          </nav>

          {/* Zone 3: 1 primary CTA button */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleSelectZone('van-phong')}
              className="px-4 py-2 text-xs sm:text-sm font-bold rounded-xl liquid-glass-accent transition-all duration-200 hover:-translate-y-[1px] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Đăng ký tham quan
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <CampusMapStage
          timeOfDay={timeOfDay}
          isAutoTime={!isManualTimeOverride}
          onChangeTimeOfDay={handleManualTimeChange}
          onRestoreAutoTime={handleRestoreAutoTime}
          visitedIds={visitedIds}
          onSelectZone={handleSelectZone}
          ambientAudio={ambientAudio}
          currentNodeId={currentNodeId}
          onWalkToNode={handleWalkToNode}
        />

        <CampusDirectorySection
          timeOfDay={timeOfDay}
          visitedIds={visitedIds}
          onSelectZone={handleSelectZone}
        />

        <GuestbookSection user={user} timeOfDay={timeOfDay} />
      </main>

      {/* Liquid Glass Institutional Footer */}
      <footer className="px-4 sm:px-6 lg:px-10 pb-8 pt-4">
        <div className="max-w-[1360px] mx-auto rounded-3xl liquid-glass p-7 sm:p-9 grid grid-cols-1 md:grid-cols-12 gap-8 text-sm">
          <div className="md:col-span-5 space-y-2">
            <p className="text-lg font-extrabold text-[#253029]">
              {SCHOOL_INFO.fullName}
            </p>
            <p className="text-xs text-[#54645b] leading-relaxed">
              {SCHOOL_INFO.legalName} · Triết lý “{SCHOOL_INFO.philosophy}”.
            </p>
            <p className="text-xs text-[#54645b] leading-relaxed">
              Địa chỉ: {SCHOOL_INFO.address}
            </p>
          </div>

          <div className="md:col-span-4 space-y-2 text-xs text-[#4b5b52]">
            <p className="font-bold text-[#253029]">Liên hệ tuyển sinh</p>
            <p>
              Hotline:{' '}
              <a
                href={SCHOOL_INFO.hotlineHref}
                className="font-bold text-[#48685a] hover:underline tabular-nums"
              >
                {SCHOOL_INFO.hotline}
              </a>
            </p>
            <p>
              Email:{' '}
              <a href={`mailto:${SCHOOL_INFO.email}`} className="hover:underline">
                {SCHOOL_INFO.email}
              </a>
            </p>
            <p>Giờ hoạt động: {SCHOOL_INFO.hoursLabel}</p>
          </div>

          <div className="md:col-span-3 space-y-2 text-xs text-[#4b5b52]">
            <p className="font-bold text-[#253029]">Kênh chính thức</p>
            <div className="flex flex-col gap-1.5">
              <a
                href={SCHOOL_INFO.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#48685a] hover:underline"
              >
                <span>facebook.com/vuontreaip</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <a
                href={SCHOOL_INFO.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#48685a] hover:underline"
              >
                <span>vuontreaip.edu.vn</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
              <div className="pt-2">
                {user ? (
                  <button
                    type="button"
                    onClick={() => void signOutUser()}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5a6a61] hover:text-[#253029] transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Đăng xuất ({user.displayName || user.email})</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="text-xs font-bold text-[#48685a] hover:underline cursor-pointer"
                  >
                    Đăng nhập Google (Phụ huynh / Quản trị)
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Interactive 9-Stop Liquid Glass Explorer Modal */}
      <ZoneExplorerModal
        zoneId={activeZoneId}
        timeOfDay={timeOfDay}
        user={user}
        authReady={authReady}
        preselectedClass={preselectedClass}
        preselectedNote={preselectedNote}
        onClose={() => setActiveZoneId(null)}
        onSelectZone={handleSelectZone}
        onBookForClass={handleBookForClass}
        onRegisterEventInterest={handleRegisterEventInterest}
      />

      {/* Discreet Floating Liquid Glass Ambient Audio Dock (Desktop) */}
      <AmbientSoundControl
        audio={ambientAudio}
        timeOfDay={timeOfDay}
        variant="floating"
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SchoolTourApp />
    </ErrorBoundary>
  );
}
