/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { BuildTimeline } from './components/BuildTimeline';
import { CrossingMarquee } from './components/CrossingMarquee';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { LoftStudio3D } from './components/LoftStudio3D';
import { LoftTypesExplorer } from './components/LoftTypesExplorer';
import { ScrollProgressLine } from './components/MotionPrimitives';
import { ReviewsAndFaq } from './components/ReviewsAndFaq';
import { ValueAndProjects } from './components/ValueAndProjects';
import { LoftTypeId, SavedDesign } from './data/loftData';

const STORAGE_KEY = 'alder_ridge_saved_designs';

export default function App() {
  const [selectedLoft, setSelectedLoft] = useState<LoftTypeId>('dormer');
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedDesigns));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [savedDesigns]);

  const scrollToStudio = () => {
    const el = document.getElementById('loft-studio');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleConfigureInStudio = (id: LoftTypeId) => {
    setSelectedLoft(id);
    scrollToStudio();
  };

  const handleSelectLoftAndScrollToTypes = (id: LoftTypeId) => {
    setSelectedLoft(id);
    const el = document.getElementById('loft-types');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSaveDesign = (design: SavedDesign) => {
    setSavedDesigns((prev) => [design, ...prev.slice(0, 9)]);
  };

  const handleDeleteDesign = (refCode: string) => {
    setSavedDesigns((prev) => prev.filter((item) => item.refCode !== refCode));
  };

  return (
    <div className="min-h-screen bg-[#F6F7F9] text-[#0F172A] antialiased">
      <ScrollProgressLine />
      <Header onOpenDesigner={scrollToStudio} />

      <main>
        <Hero onStartStudio={scrollToStudio} />

        <CrossingMarquee />

        <LoftTypesExplorer
          selectedLoft={selectedLoft}
          onSelectLoft={setSelectedLoft}
          onConfigureInStudio={handleConfigureInStudio}
        />

        <LoftStudio3D
          selectedLoft={selectedLoft}
          onSelectLoft={setSelectedLoft}
          savedDesigns={savedDesigns}
          onSaveDesign={handleSaveDesign}
          onDeleteDesign={handleDeleteDesign}
        />

        <BuildTimeline />

        <ValueAndProjects
          selectedLoft={selectedLoft}
          onSelectLoft={setSelectedLoft}
          onConfigureInStudio={handleConfigureInStudio}
        />

        <ReviewsAndFaq
          onOpenStudio={scrollToStudio}
          onSelectLoftAndScroll={handleSelectLoftAndScrollToTypes}
        />
      </main>
    </div>
  );
}
