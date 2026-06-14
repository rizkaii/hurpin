'use client';

import { useRef, useState, useEffect } from 'react';
import { getAllLetters } from '@/lib/letters';
import { markLetterTraced, markNumberTraced, getProgress, toSyncPayload } from '@/lib/progress';
import { speakLetter } from '@/lib/sound';
import { triggerSync } from '@/lib/sync';
import { syncProgress } from '@/lib/api';
import { getToken, getActiveChildId } from '@/lib/auth';
import type { TracingCanvasHandle } from '@/components/TracingCanvas';
import { Letter } from '@/lib/types';

import { ModeSelect } from './_ModeSelect';
import { CompletionView } from './_CompletionView';
import { TracingView } from './_TracingView';
import {
  DrawState,
  LCase,
  View,
  loadIndex,
  numberList,
  resetIndex,
  saveIndex,
} from './_storage';

/**
 * Top-level orchestrator for the writing flow. Owns the cross-view state
 * (which mode, current index, draw status) and delegates rendering to one of
 * three sub-components based on the active view.
 */
export default function MenulisPage() {
  const [view, setView] = useState<View>('select');
  const [letterCase, setLetterCase] = useState<LCase>('lower');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [drawState, setDrawState] = useState<DrawState>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [showStar, setShowStar] = useState(false);
  const [savedLower, setSavedLower] = useState(0);
  const [savedUpper, setSavedUpper] = useState(0);
  const [savedNumber, setSavedNumber] = useState(0);

  const canvasRef = useRef<TracingCanvasHandle>(null);
  const allLetters = getAllLetters();

  const isNumberMode = letterCase === 'number';
  const totalItems = isNumberMode ? numberList.length : allLetters.length;
  const currentGlyph = isNumberMode
    ? numberList[currentIndex]
    : (letterCase === 'upper'
        ? allLetters[currentIndex]?.letter.toUpperCase()
        : allLetters[currentIndex]?.letter);
  const currentLetter = isNumberMode ? numberList[currentIndex] : allLetters[currentIndex]?.letter;

  // Hydrate persisted indices on the client so SSR doesn't see localStorage.
  // Also falls back to progress data (letters_traced count) if the menulis
  // index key is missing — happens after a fresh Docker restart where
  // SyncProvider restored hurpin_progress but the menulis-specific keys
  // haven't been written yet.
  useEffect(() => {
    function resolveIndex(lc: LCase): number {
      const direct = loadIndex(lc);
      if (direct > 0) return direct;

      // Fallback: derive from letters_traced / numbers_traced in hurpin_progress
      if (typeof window === 'undefined') return 0;
      try {
        const raw = localStorage.getItem('hurpin_progress');
        if (!raw) return 0;
        const prog = JSON.parse(raw) as { lettersTraced?: string[]; numbersTraced?: string[] };
        if (lc === 'number') {
          return Math.min(prog.numbersTraced?.length ?? 0, 10);
        }
        // lower and upper share the same traced list
        return Math.min(prog.lettersTraced?.length ?? 0, allLetters.length);
      } catch {
        return 0;
      }
    }

    function applyResolved() {
      const lower  = resolveIndex('lower');
      const upper  = resolveIndex('upper');
      const number = resolveIndex('number');

      setSavedLower(lower);
      setSavedUpper(upper);
      setSavedNumber(number);

      // Persist the resolved values so next renders are consistent
      if (lower  > 0 && loadIndex('lower')  === 0) saveIndex('lower',  lower);
      if (number > 0 && loadIndex('number') === 0) saveIndex('number', number);
    }

    // Run immediately (catches already-restored data)
    applyResolved();

    // Re-run after a short delay to catch SyncProvider's async restore
    // (SyncProvider fetches from server in useEffect which may complete after us)
    const timer = setTimeout(applyResolved, 1500);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Update the saved-index state for the active mode (mirrors localStorage). */
  const refreshSavedIndex = (lc: LCase, idx: number) => {
    if (lc === 'lower') setSavedLower(idx);
    else if (lc === 'upper') setSavedUpper(idx);
    else setSavedNumber(idx);
  };

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleSelectMode = (lc: LCase) => {
    const savedIdx = loadIndex(lc);
    setLetterCase(lc);
    setCurrentIndex(savedIdx);
    setDrawState('idle');
    setView('draw');
  };

  const handleSuccess = () => {
    if (isNumberMode) {
      markNumberTraced(currentLetter as string);
    } else {
      markLetterTraced(currentLetter as Letter);
    }
    speakLetter(currentGlyph);
    setDrawState('success');
    setShowStar(true);
    setTimeout(() => setShowStar(false), 1800);

    // Push langsung ke server
    const token = getToken();
    const childId = getActiveChildId();
    console.log('[Hurpin] handleSuccess - token:', token ? token.slice(0, 20) + '...' : 'NULL', '| childId:', childId);
    if (token && childId) {
      const prog = getProgress();
      const payload = toSyncPayload(prog);
      syncProgress(token, childId, payload)
        .then(() => console.log('[Hurpin] Progress tersimpan:', payload.letters_traced, payload.numbers_traced))
        .catch((err) => console.error('[Hurpin] Gagal simpan progress:', err));
    } else {
      console.warn('[Hurpin] Tidak ada token/childId, coba triggerSync');
      triggerSync();
    }
  };

  const handleError = (msg: string) => {
    setDrawState('error');
    setErrorMsg(msg);
    setTimeout(() => setDrawState('idle'), 4500);
  };

  const handleClear = () => {
    canvasRef.current?.clear();
    setDrawState('idle');
    setErrorMsg('');
  };

  const handleCheck = () => {
    canvasRef.current?.check();
  };

  const handleNext = () => {
    const next = currentIndex + 1;
    if (next >= totalItems) {
      resetIndex(letterCase);
      refreshSavedIndex(letterCase, 0);
      setView('complete');
    } else {
      setCurrentIndex(next);
      saveIndex(letterCase, next);
      refreshSavedIndex(letterCase, next);
      setDrawState('idle');
      setErrorMsg('');
      canvasRef.current?.clear();
    }
  };

  const handleBack = () => {
    setView('select');
    setDrawState('idle');
  };

  const handleRestartFromCompletion = () => {
    resetIndex(letterCase);
    refreshSavedIndex(letterCase, 0);
    setCurrentIndex(0);
    setDrawState('idle');
    setView('draw');
  };

  // ── View routing ──────────────────────────────────────────────────────────
  if (view === 'select') {
    return (
      <ModeSelect
        allLetters={allLetters}
        savedLower={savedLower}
        savedUpper={savedUpper}
        savedNumber={savedNumber}
        onSelect={handleSelectMode}
      />
    );
  }

  if (view === 'complete') {
    return (
      <CompletionView
        letterCase={letterCase}
        onRestart={handleRestartFromCompletion}
        onBackToSelect={() => setView('select')}
      />
    );
  }

  return (
    <TracingView
      canvasRef={canvasRef}
      letterCase={letterCase}
      isNumberMode={isNumberMode}
      currentGlyph={currentGlyph}
      currentIndex={currentIndex}
      totalItems={totalItems}
      drawState={drawState}
      errorMsg={errorMsg}
      showStar={showStar}
      onBack={handleBack}
      onSuccess={handleSuccess}
      onError={handleError}
      onClear={handleClear}
      onCheck={handleCheck}
      onNext={handleNext}
    />
  );
}
