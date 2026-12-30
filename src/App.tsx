import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { INITIAL_SPREADS } from './data/initialBook';
import {
  BookSpread,
  BookStatePersist,
  CoverConfig,
  DeskTheme,
  PhotoMeta,
} from './types/book';
import {
  DEFAULT_COVER_CONFIG,
  loadBookState,
  saveBookState,
} from './utils/storage';
import { playPageTurnSound, playStampSound } from './utils/audio';
import { AmbientEffects } from './components/AmbientEffects';
import { TopBar } from './components/TopBar';
import { Book3D } from './components/Book3D';
import { BookControlsDock } from './components/BookControlsDock';
import { LightboxItem, LightboxModal } from './components/LightboxModal';
import { OverviewModal } from './components/OverviewModal';
import { AddMemoryDrawer } from './components/AddMemoryDrawer';
import { NotesDrawer } from './components/NotesDrawer';
import { CoverEditorModal } from './components/CoverEditorModal';
import { PrintViewModal } from './components/PrintViewModal';

export default function App() {
  const [persisted, setPersisted] = useState<BookStatePersist>(() =>
    loadBookState()
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [addDrawerOpen, setAddDrawerOpen] = useState(false);
  const [notesDrawerOpen, setNotesDrawerOpen] = useState(false);
  const [coverEditorOpen, setCoverEditorOpen] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const coverConfig: CoverConfig = persisted.coverConfig ?? DEFAULT_COVER_CONFIG;

  // Merge curated initial spreads with user custom spreads inserted before the back cover
  const spreads = useMemo<BookSpread[]>(() => {
    const frontAndBody = INITIAL_SPREADS.slice(0, INITIAL_SPREADS.length - 1);
    const backCover = INITIAL_SPREADS[INITIAL_SPREADS.length - 1];
    return [...frontAndBody, ...persisted.customSpreads, backCover];
  }, [persisted.customSpreads]);

  // Flatten all viewable photos for Lightbox cycling
  const allPhotos = useMemo<LightboxItem[]>(() => {
    const list: LightboxItem[] = [];
    for (const sp of spreads) {
      if (sp.primaryPhoto && sp.template !== 'cover') {
        list.push({ photo: sp.primaryPhoto, spreadTitle: sp.title });
      }
      if (sp.secondaryPhotos) {
        for (const sub of sp.secondaryPhotos) {
          list.push({ photo: sub, spreadTitle: sp.title });
        }
      }
    }
    return list;
  }, [spreads]);

  // Persist state changes cleanly to localStorage
  useEffect(() => {
    saveBookState(persisted);
  }, [persisted]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const handleChangeIndex = useCallback(
    (nextIndex: number, silent = false) => {
      const clamped = Math.max(0, Math.min(spreads.length - 1, nextIndex));
      if (clamped === currentIndex) return;
      if (!silent && persisted.preferences.soundEnabled) {
        playPageTurnSound(clamped > currentIndex ? 'next' : 'prev');
      }
      setCurrentIndex(clamped);
    },
    [currentIndex, persisted.preferences.soundEnabled, spreads.length]
  );

  // Keyboard arrow navigation when no modal/input is focused
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        overviewOpen ||
        addDrawerOpen ||
        notesDrawerOpen ||
        coverEditorOpen ||
        printOpen ||
        lightboxIndex !== null
      ) {
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'ArrowRight') {
        handleChangeIndex(currentIndex + 1);
      } else if (e.key === 'ArrowLeft') {
        handleChangeIndex(currentIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    addDrawerOpen,
    coverEditorOpen,
    currentIndex,
    handleChangeIndex,
    lightboxIndex,
    notesDrawerOpen,
    overviewOpen,
    printOpen,
  ]);

  // Auto-flip slideshow timer
  useEffect(() => {
    if (!isAutoPlay) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => {
        const next = prev >= spreads.length - 1 ? 0 : prev + 1;
        if (persisted.preferences.soundEnabled) {
          playPageTurnSound(next > prev ? 'next' : 'prev');
        }
        return next;
      });
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isAutoPlay, persisted.preferences.soundEnabled, spreads.length]);

  const handleToggleBookmark = () => {
    setPersisted((prev) => {
      const next = prev.bookmarkSpreadIndex === currentIndex ? null : currentIndex;
      showToast(next === null ? '已取出丝带书签' : '已在此页夹入丝带书签');
      return { ...prev, bookmarkSpreadIndex: next };
    });
  };

  const handleToggleStamp = (spreadId: string) => {
    setPersisted((prev) => {
      const exists = prev.stampedSpreads.includes(spreadId);
      if (!exists && prev.preferences.soundEnabled) {
        playStampSound();
      }
      const nextList = exists
        ? prev.stampedSpreads.filter((id) => id !== spreadId)
        : [...prev.stampedSpreads, spreadId];
      showToast(exists ? '已取消朱砂印章' : '已加盖朱砂珍藏印');
      return { ...prev, stampedSpreads: nextList };
    });
  };

  const handleSaveMarginalia = (spreadId: string, text: string) => {
    const today = new Date();
    const formatted = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    setPersisted((prev) => {
      const next = { ...prev.marginalia };
      if (!text) {
        delete next[spreadId];
      } else {
        next[spreadId] = { spreadId, text, updatedAt: formatted };
        showToast('批注已保存在书页留白处');
      }
      return { ...prev, marginalia: next };
    });
  };

  const handleAddSpread = (newSpread: BookSpread) => {
    const targetIdx = spreads.length - 1; // Position right before back cover
    setPersisted((prev) => ({
      ...prev,
      customSpreads: [...prev.customSpreads, newSpread],
    }));
    showToast(`已将「${newSpread.title}」装订进画册`);
    window.setTimeout(() => {
      if (persisted.preferences.soundEnabled) playPageTurnSound('next');
      setCurrentIndex(targetIdx);
    }, 180);
  };

  const handleDeleteCustom = (spreadId: string) => {
    setPersisted((prev) => ({
      ...prev,
      customSpreads: prev.customSpreads.filter((s) => s.id !== spreadId),
      stampedSpreads: prev.stampedSpreads.filter((id) => id !== spreadId),
    }));
    setCurrentIndex((idx) => Math.max(0, Math.min(idx, spreads.length - 2)));
    showToast('已移除该自定义跨页');
  };

  const handleTogglePref = (
    key:
      | 'soundEnabled'
      | 'dustEnabled'
      | 'grainEnabled'
      | 'lightLeakEnabled'
      | 'loupeEnabled'
  ) => {
    setPersisted((prev) => {
      const nextVal = !prev.preferences[key];
      const updates: Partial<typeof prev.preferences> = { [key]: nextVal };
      if (key === 'grainEnabled') {
        updates.lightLeakEnabled = nextVal;
      }
      if (key === 'loupeEnabled') {
        showToast(nextVal ? '放大镜已开启：悬停照片查看细节' : '放大镜已关闭');
      }
      return {
        ...prev,
        preferences: { ...prev.preferences, ...updates },
      };
    });
  };

  const handleSetDeskTheme = (deskTheme: DeskTheme) => {
    setPersisted((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, deskTheme },
    }));
  };

  const handleOpenLightbox = (photo: PhotoMeta) => {
    const found = allPhotos.findIndex((item) => item.photo.id === photo.id);
    if (found !== -1) setLightboxIndex(found);
  };

  const handleSaveCover = (nextCover: CoverConfig) => {
    setPersisted((prev) => ({
      ...prev,
      coverConfig: nextCover,
    }));
    showToast('封面样式已更新并保存');
  };

  const deskTheme = persisted.preferences.deskTheme;
  const activeView = overviewOpen
    ? 'overview'
    : notesDrawerOpen
      ? 'notes'
      : currentIndex === 1
        ? 'index'
        : 'book';

  return (
    <div
      className={`relative min-h-screen h-screen w-full flex flex-col overflow-hidden transition-colors duration-700 desk-${deskTheme}`}
    >
      {/* Flowing golden dust motes, sunlight beam, analog grain & warm light leak */}
      <AmbientEffects
        dustEnabled={persisted.preferences.dustEnabled}
        grainEnabled={persisted.preferences.grainEnabled}
        lightLeakEnabled={persisted.preferences.lightLeakEnabled}
        isLightDesk={deskTheme === 'linen'}
      />

      {/* Clean 3-zone Top Bar */}
      <TopBar
        deskTheme={deskTheme}
        activeView={activeView}
        onGoHome={() => {
          setOverviewOpen(false);
          setNotesDrawerOpen(false);
          handleChangeIndex(0);
        }}
        onJumpIndex={() => {
          setOverviewOpen(false);
          setNotesDrawerOpen(false);
          handleChangeIndex(1);
        }}
        onOpenOverview={() => {
          setNotesDrawerOpen(false);
          setOverviewOpen(true);
        }}
        onOpenNotes={() => {
          setOverviewOpen(false);
          setNotesDrawerOpen(true);
        }}
        onOpenAddMemory={() => setAddDrawerOpen(true)}
      />

      {/* Centerpiece Interactive 3D Hardcover Book */}
      <main className={`relative z-10 flex-1 flex flex-col min-h-0 ${printOpen ? 'print-hide' : ''}`}>
        <Book3D
          spreads={spreads}
          currentIndex={currentIndex}
          bookmarkIndex={persisted.bookmarkSpreadIndex}
          stampedSpreads={persisted.stampedSpreads}
          marginalia={persisted.marginalia}
          coverConfig={coverConfig}
          loupeEnabled={persisted.preferences.loupeEnabled}
          onChangeIndex={handleChangeIndex}
          onToggleBookmark={handleToggleBookmark}
          onToggleStamp={handleToggleStamp}
          onSaveMarginalia={handleSaveMarginalia}
          onOpenLightbox={handleOpenLightbox}
          onOpenAddMemory={() => setAddDrawerOpen(true)}
          onOpenCoverEditor={() => setCoverEditorOpen(true)}
          onOpenPrint={() => setPrintOpen(true)}
        />

        {/* Floating minimal reader controls dock */}
        <BookControlsDock
          spreads={spreads}
          currentIndex={currentIndex}
          maxIndex={spreads.length - 1}
          isBookmarked={persisted.bookmarkSpreadIndex === currentIndex}
          isAutoPlay={isAutoPlay}
          preferences={persisted.preferences}
          onPrev={() => handleChangeIndex(currentIndex - 1)}
          onNext={() => handleChangeIndex(currentIndex + 1)}
          onJump={(idx) => handleChangeIndex(idx)}
          onToggleBookmark={handleToggleBookmark}
          onToggleAutoPlay={() => setIsAutoPlay((v) => !v)}
          onTogglePref={handleTogglePref}
          onSetDeskTheme={handleSetDeskTheme}
          onOpenOverview={() => setOverviewOpen(true)}
          onOpenNotes={() => setNotesDrawerOpen(true)}
          onOpenCoverEditor={() => setCoverEditorOpen(true)}
          onOpenPrint={() => setPrintOpen(true)}
        />
      </main>

      {/* Subtle transient feedback toast */}
      {toast && (
        <div
          role="status"
          className="print-hide fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-[#1d1915]/92 border border-[#d4b67d]/30 text-[#f3ece0] text-xs tracking-wide shadow-xl backdrop-blur-md pointer-events-none"
        >
          {toast}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      <LightboxModal
        items={allPhotos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onSelect={(idx) => setLightboxIndex(idx)}
      />

      {/* All-Spreads Contact Sheet Overview */}
      <OverviewModal
        open={overviewOpen}
        spreads={spreads}
        currentIndex={currentIndex}
        bookmarkIndex={persisted.bookmarkSpreadIndex}
        stampedSpreads={persisted.stampedSpreads}
        onClose={() => setOverviewOpen(false)}
        onJump={(idx) => handleChangeIndex(idx)}
        onDeleteCustom={handleDeleteCustom}
      />

      {/* Add Custom Memory Spread Drawer */}
      <AddMemoryDrawer
        open={addDrawerOpen}
        nextChapterNumber={persisted.customSpreads.length + 1}
        soundEnabled={persisted.preferences.soundEnabled}
        onClose={() => setAddDrawerOpen(false)}
        onAddSpread={handleAddSpread}
      />

      {/* Bookmark & Marginalia Drawer */}
      <NotesDrawer
        open={notesDrawerOpen}
        spreads={spreads}
        bookmarkIndex={persisted.bookmarkSpreadIndex}
        stampedSpreads={persisted.stampedSpreads}
        marginalia={persisted.marginalia}
        onClose={() => setNotesDrawerOpen(false)}
        onJump={(idx) => handleChangeIndex(idx)}
      />

      {/* Customizable Printable Cover Modal */}
      <CoverEditorModal
        open={coverEditorOpen}
        coverConfig={coverConfig}
        spreads={spreads}
        soundEnabled={persisted.preferences.soundEnabled}
        onClose={() => setCoverEditorOpen(false)}
        onSave={handleSaveCover}
      />

      {/* Print-Ready Flat Spreads Preview & PDF Export */}
      <PrintViewModal
        open={printOpen}
        spreads={spreads}
        coverConfig={coverConfig}
        stampedSpreads={persisted.stampedSpreads}
        marginalia={persisted.marginalia}
        onClose={() => setPrintOpen(false)}
      />
    </div>
  );
}
