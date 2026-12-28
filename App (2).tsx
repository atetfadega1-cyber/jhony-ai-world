/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  CreditCard,
  Film,
  FolderOpen,
  Image,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PenTool,
  X,
} from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { DashboardView, type StudioTab } from './components/DashboardView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingView } from './components/LandingView';
import { LanguageSwitch } from './components/LanguageSwitch';
import { LibraryView } from './components/LibraryView';
import { ImageStudioView, VideoStudioView } from './components/MediaStudiosView';
import { PricingView } from './components/PricingView';
import { StoryStudioView } from './components/StoryStudioView';
import { TelegramSyncView } from './components/TelegramSyncView';
import { SHOWCASE_ITEMS } from './data/showcase';
import {
  auth,
  createTelegramLinkCode,
  deleteLibraryItem,
  ensureUserProfile,
  fetchActiveTelegramLink,
  fetchUserLibrary,
  fetchUserTransactions,
  saveLibraryItemAndSpend,
  signOutUser,
  testFirestoreConnection,
  toggleLibraryFavorite,
  updatePreferredLanguage,
} from './lib/firebase';
import {
  STARTER_CREDITS,
  TELEGRAM_BOT_HANDLE,
  generateTelegramLinkCode,
  sanitizeId,
} from './shared/domain';
import { getCopy } from './shared/i18n';
import type {
  CreditTransaction,
  LibraryItem,
  PlanId,
  SupportedLanguage,
  TelegramLink,
  UserProfile,
} from './shared/types';

function AppShell() {
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const [mode, setMode] = useState<'landing' | 'studio'>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1' || params.get('studio') === '1') {
        return 'studio';
      }
    }
    return 'landing';
  });
  const [activeTab, setActiveTab] = useState<StudioTab>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');

  // Guest preview state when unauthenticated
  const [guestCredits, setGuestCredits] = useState(STARTER_CREDITS);
  const [guestLibrary, setGuestLibrary] = useState<LibraryItem[]>(SHOWCASE_ITEMS);
  const [guestLink, setGuestLink] = useState<TelegramLink | null>(null);

  // Authenticated state synced with Firestore
  const [libraryItems, setLibraryItems] = useState<LibraryItem[]>([]);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [telegramLink, setTelegramLink] = useState<TelegramLink | null>(null);
  const [selectedLibraryItem, setSelectedLibraryItem] = useState<LibraryItem | null>(null);

  const copy = getCopy(language);
  const isSignedIn = Boolean(firebaseUser && profile);
  const activeCredits = isSignedIn ? profile!.creditsBalance : guestCredits;
  const activePlanId: PlanId = isSignedIn ? profile!.planId : 'free';
  const visibleLibrary = isSignedIn && libraryItems.length > 0 ? libraryItems : guestLibrary;
  const activeLink = isSignedIn ? telegramLink : guestLink;

  useEffect(() => {
    testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setProfile(null);
        setLibraryItems([]);
        setTransactions([]);
        setTelegramLink(null);
        setAuthReady(true);
        return;
      }

      if (user.emailVerified) {
        try {
          const loaded = await ensureUserProfile(user, language);
          setProfile(loaded);
          if (loaded.preferredLanguage) {
            setLanguage(loaded.preferredLanguage);
          }
          const [items, txs, link] = await Promise.all([
            fetchUserLibrary(user.uid),
            fetchUserTransactions(user.uid),
            fetchActiveTelegramLink(user.uid),
          ]);
          setLibraryItems(items);
          setTransactions(txs);
          setTelegramLink(link);
        } catch (err) {
          console.error('Could not sync Firebase profile:', err);
        }
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  async function handleLanguageChange(nextLang: SupportedLanguage) {
    setLanguage(nextLang);
    if (firebaseUser && profile && firebaseUser.emailVerified) {
      try {
        await updatePreferredLanguage(firebaseUser.uid, nextLang);
        setProfile((prev) => (prev ? { ...prev, preferredLanguage: nextLang } : prev));
      } catch (err) {
        console.error(err);
      }
    }
  }

  function handleOpenStudio(tab: StudioTab = 'dashboard') {
    setActiveTab(tab);
    setMode('studio');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleSaveCreation(
    item: Omit<LibraryItem, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) {
    if (firebaseUser && profile && firebaseUser.emailVerified) {
      const { savedItem, nextBalance, nextTotalGenerations } = await saveLibraryItemAndSpend(
        firebaseUser.uid,
        profile,
        item
      );
      setLibraryItems((prev) => [savedItem, ...prev]);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              creditsBalance: nextBalance,
              totalGenerations: nextTotalGenerations,
            }
          : prev
      );
      const txs = await fetchUserTransactions(firebaseUser.uid);
      setTransactions(txs);
      return;
    }

    // Guest preview local save
    const now = new Date().toISOString();
    const previewItem: LibraryItem = {
      ...item,
      id: sanitizeId(`preview_${Date.now()}`),
      ownerId: 'guest',
      createdAt: now,
      updatedAt: now,
    };
    setGuestLibrary((prev) => [previewItem, ...prev]);
    setGuestCredits((prev) => Math.max(0, prev - item.creditsUsed));
  }

  async function handleToggleFavorite(item: LibraryItem) {
    const nextVal = !item.isFavorite;
    if (firebaseUser && profile && firebaseUser.emailVerified && item.ownerId === firebaseUser.uid) {
      await toggleLibraryFavorite(firebaseUser.uid, item.id, nextVal);
      setLibraryItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, isFavorite: nextVal } : i))
      );
    } else {
      setGuestLibrary((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, isFavorite: nextVal } : i))
      );
    }
    if (selectedLibraryItem?.id === item.id) {
      setSelectedLibraryItem({ ...selectedLibraryItem, isFavorite: nextVal });
    }
  }

  async function handleDeleteItem(item: LibraryItem) {
    if (firebaseUser && profile && firebaseUser.emailVerified && item.ownerId === firebaseUser.uid) {
      await deleteLibraryItem(firebaseUser.uid, item.id);
      setLibraryItems((prev) => prev.filter((i) => i.id !== item.id));
    } else {
      setGuestLibrary((prev) => prev.filter((i) => i.id !== item.id));
    }
    if (selectedLibraryItem?.id === item.id) {
      setSelectedLibraryItem(null);
    }
  }

  async function handleGenerateTelegramCode() {
    if (firebaseUser && profile && firebaseUser.emailVerified) {
      const link = await createTelegramLinkCode(firebaseUser.uid);
      setTelegramLink(link);
      return;
    }
    const now = new Date();
    const expires = new Date(now.getTime() + 15 * 60 * 1000);
    setGuestLink({
      id: `preview_${Date.now()}`,
      ownerId: 'guest',
      code: generateTelegramLinkCode(8),
      status: 'pending',
      botHandle: TELEGRAM_BOT_HANDLE,
      createdAt: now.toISOString(),
      expiresAt: expires.toISOString(),
    });
  }

  const sidebarItems: Array<{ id: StudioTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'dashboard', label: copy.nav.dashboard, icon: LayoutDashboard },
    { id: 'stories', label: copy.nav.stories, icon: PenTool },
    { id: 'images', label: copy.nav.images, icon: Image },
    { id: 'videos', label: copy.nav.videos, icon: Film },
    { id: 'library', label: copy.nav.library, icon: FolderOpen },
    { id: 'pricing', label: copy.nav.pricing, icon: CreditCard },
    { id: 'telegram', label: copy.nav.telegram, icon: MessageSquare },
  ];

  if (mode === 'landing') {
    return (
      <div className="min-h-screen bg-[#090C10] text-[#F4F2ED]">
        {/* Top Bar Contract: 3 clean zones */}
        <header className="sticky top-0 z-40 border-b border-[#F4F2ED]/8 bg-[#090C10]/90 backdrop-blur-md">
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-base sm:text-lg font-bold tracking-[0.04em] text-[#F4F2ED] whitespace-nowrap shrink-0 font-display"
            >
              {copy.brand}
            </button>

            <nav
              aria-label="Primary"
              className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9AA3B2]"
            >
              <button
                type="button"
                onClick={() => handleOpenStudio('dashboard')}
                className="hover:text-[#F4F2ED] transition-colors whitespace-nowrap shrink-0"
              >
                {copy.nav.studio}
              </button>
              <button
                type="button"
                onClick={() => handleOpenStudio('library')}
                className="hover:text-[#F4F2ED] transition-colors whitespace-nowrap shrink-0"
              >
                {copy.nav.library}
              </button>
              <a
                href="#pricing"
                className="hover:text-[#F4F2ED] transition-colors whitespace-nowrap shrink-0"
              >
                {copy.nav.pricing}
              </a>
              <a
                href="#telegram"
                className="hover:text-[#F4F2ED] transition-colors whitespace-nowrap shrink-0"
              >
                {copy.nav.telegram}
              </a>
            </nav>

            <button
              type="button"
              onClick={() => {
                if (isSignedIn) {
                  handleOpenStudio('dashboard');
                } else {
                  setAuthModalMode('login');
                  setAuthModalOpen(true);
                }
              }}
              className="px-4 py-2 rounded-lg bg-[#E2A83B] text-[#090C10] text-xs font-semibold hover:bg-[#ECC060] transition-colors whitespace-nowrap shrink-0"
            >
              {isSignedIn ? copy.actions.openStudio : copy.actions.signIn}
            </button>
          </div>
        </header>

        <main>
          <LandingView
            language={language}
            onLanguageChange={handleLanguageChange}
            onOpenStudio={handleOpenStudio}
            onSelectShowcaseItem={(item) => {
              setSelectedLibraryItem(item);
              handleOpenStudio('library');
            }}
            onChoosePlan={() => handleOpenStudio('pricing')}
            onOpenAuth={(m) => {
              setAuthModalMode(m);
              setAuthModalOpen(true);
            }}
          />
        </main>

        <AuthModal
          isOpen={authModalOpen}
          initialMode={authModalMode}
          language={language}
          onClose={() => setAuthModalOpen(false)}
          onAuthenticated={() => handleOpenStudio('dashboard')}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090C10] text-[#F4F2ED] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 border-r border-[#F4F2ED]/8 bg-[#0D1117] p-5 sticky top-0 h-screen">
        <button
          type="button"
          onClick={() => setMode('landing')}
          className="text-left text-lg font-bold tracking-tight text-[#F4F2ED] font-display px-2 mb-8"
        >
          {copy.brand}
        </button>

        <nav aria-label="Studio navigation" className="flex-1 space-y-1">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#E2A83B]/14 text-[#E2A83B]'
                    : 'text-[#9AA3B2] hover:text-[#F4F2ED] hover:bg-[#161D27]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-[#F4F2ED]/8 space-y-3">
          <div className="px-2 flex items-center justify-between text-xs">
            <span className="text-[#9AA3B2]">{copy.dashboard.creditsAvailable}</span>
            <span className="font-mono tabular-nums font-semibold text-[#E2A83B]">
              {activeCredits}
            </span>
          </div>

          {isSignedIn ? (
            <button
              type="button"
              onClick={() => signOutUser()}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[#F4F2ED]/12 text-xs text-[#9AA3B2] hover:text-[#F4F2ED] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              {copy.actions.signOut}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setAuthModalMode('login');
                setAuthModalOpen(true);
              }}
              className="w-full py-2 px-3 rounded-lg bg-[#E2A83B] text-[#090C10] text-xs font-semibold hover:bg-[#ECC060] transition-colors"
            >
              {copy.actions.signIn}
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] bg-[#0D1117] border-r border-[#F4F2ED]/10 p-5 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('landing');
                  setMobileMenuOpen(false);
                }}
                className="text-base font-bold text-[#F4F2ED] font-display"
              >
                {copy.brand}
              </button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={copy.actions.close}
                className="p-1.5 text-[#9AA3B2] hover:text-[#F4F2ED]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                      active
                        ? 'bg-[#E2A83B]/14 text-[#E2A83B]'
                        : 'text-[#9AA3B2] hover:text-[#F4F2ED]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-[#F4F2ED]/8">
              <LanguageSwitch value={language} onChange={handleLanguageChange} />
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 border-b border-[#F4F2ED]/8 bg-[#090C10]/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-lg text-[#9AA3B2] hover:text-[#F4F2ED] hover:bg-[#161D27]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-medium text-[#9AA3B2] truncate">
              <button
                type="button"
                onClick={() => setMode('landing')}
                className="hover:text-[#F4F2ED] transition-colors"
              >
                {copy.brand}
              </button>
              <span className="mx-2 text-[#F4F2ED]/25">/</span>
              <span className="text-[#F4F2ED]">
                {sidebarItems.find((i) => i.id === activeTab)?.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:block">
              <LanguageSwitch value={language} onChange={handleLanguageChange} />
            </div>
            <div className="font-mono tabular-nums text-xs text-[#E2A83B] whitespace-nowrap">
              {activeCredits} cr
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
          {!authReady ? (
            <div className="h-64 flex items-center justify-center text-sm text-[#9AA3B2]">
              Loading studio...
            </div>
          ) : (
            <>
              {firebaseUser && !firebaseUser.emailVerified && (
                <div className="mb-6 rounded-lg bg-[#F59E0B]/10 border border-[#F59E0B]/25 px-4 py-3 text-xs text-[#F59E0B]">
                  Please verify your email address ({firebaseUser.email}) to enable cloud Firestore
                  syncing across web and {TELEGRAM_BOT_HANDLE}.
                </div>
              )}

              {activeTab === 'dashboard' && (
                <DashboardView
                  language={language}
                  displayName={profile?.displayName || 'Creator'}
                  isSignedIn={isSignedIn}
                  creditsBalance={activeCredits}
                  planId={activePlanId}
                  telegramLinked={Boolean(profile?.telegramLinked)}
                  libraryItems={visibleLibrary}
                  onNavigate={setActiveTab}
                  onSelectItem={setSelectedLibraryItem}
                  onOpenAuth={() => {
                    setAuthModalMode('login');
                    setAuthModalOpen(true);
                  }}
                />
              )}

              {activeTab === 'stories' && (
                <StoryStudioView
                  language={language}
                  creditsBalance={activeCredits}
                  onSaveCreation={handleSaveCreation}
                />
              )}

              {activeTab === 'images' && (
                <ImageStudioView
                  language={language}
                  creditsBalance={activeCredits}
                  onSaveCreation={handleSaveCreation}
                />
              )}

              {activeTab === 'videos' && (
                <VideoStudioView
                  language={language}
                  creditsBalance={activeCredits}
                  onSaveCreation={handleSaveCreation}
                />
              )}

              {activeTab === 'library' && (
                <LibraryView
                  language={language}
                  items={visibleLibrary}
                  onToggleFavorite={handleToggleFavorite}
                  onDelete={handleDeleteItem}
                  onGoCreate={() => setActiveTab('stories')}
                  selectedItem={selectedLibraryItem}
                  onSelectItem={setSelectedLibraryItem}
                />
              )}

              {activeTab === 'pricing' && (
                <PricingView
                  language={language}
                  activePlanId={activePlanId}
                  transactions={transactions}
                />
              )}

              {activeTab === 'telegram' && (
                <TelegramSyncView
                  language={language}
                  telegramLinked={Boolean(profile?.telegramLinked)}
                  telegramUsername={profile?.telegramUsername}
                  activeLink={activeLink}
                  onGenerateCode={handleGenerateTelegramCode}
                />
              )}
            </>
          )}
        </main>
      </div>

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        language={language}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={() => setActiveTab('dashboard')}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
