import { useEffect, useRef } from 'react';
import { ReadingMilestones, trackEvent } from '../utils/analytics';

export const useReaderAnalytics = (bookId: string, language: string, surface: string) => {
  const visit = useRef<{
    identity: string; milestones: ReadingMilestones; activeSeconds: number;
  } | null>(null);

  useEffect(() => {
    const identity = `${bookId}:${language}:${surface}`;
    const parameters = { content_id: bookId, content_type: 'book_summary', content_language: language, surface };
    if (visit.current?.identity !== identity) {
      visit.current = { identity, milestones: new ReadingMilestones(), activeSeconds: 0 };
      trackEvent('summary_view', parameters);
    }
    const currentVisit = visit.current;
    let previousTick = performance.now();
    const tick = () => {
      const now = performance.now();
      const elapsed = Math.min(2, (now - previousTick) / 1000);
      previousTick = now;
      if (document.visibilityState !== 'visible') return;
      const content = document.querySelector<HTMLElement>('[data-analytics-reading-content]');
      if (!content) return;
      const rect = content.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= window.innerHeight) return;
      currentVisit.activeSeconds += elapsed;
      const depth = Math.max(0, Math.min(100, (window.innerHeight - rect.top) / rect.height * 100));
      for (const milestone of currentVisit.milestones.reached(depth, currentVisit.activeSeconds)) {
        trackEvent('reading_progress', {
          ...parameters, percent_scrolled: milestone, active_seconds: Math.floor(currentVisit.activeSeconds),
        });
      }
    };
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [bookId, language, surface]);
};
