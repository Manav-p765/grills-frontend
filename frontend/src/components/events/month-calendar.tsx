'use client';

import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Container } from '@/components/layout/container';
import { Section } from '@/components/layout/section';
import { AnimatedReveal } from '@/components/primitives/animated-reveal';
import { Heading } from '@/components/primitives/heading';
import { VisuallyHidden } from '@/components/primitives/visually-hidden';
import { getBandProfileForEvent } from '@/lib/band-schedule';
import type { BandProfile } from '@/lib/band-schedule';
import { parsePacificDate } from '@/lib/datetime';
import type { EventItem } from '@/types/api';

export interface MonthCalendarProps {
  events: EventItem[];
}

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface ActiveBandPreview {
  evt: EventItem;
  bandName: string;
  genre: string;
  timeStr: string;
  stage: string;
  profile: BandProfile;
  dateStr: string;
  x: number;
  y: number;
  alignRight: boolean;
  showAbove: boolean;
  /** Opened by click or keyboard: holds focus until closed. */
  isPinned: boolean;
}

export function MonthCalendar({ events }: MonthCalendarProps): ReactNode {
  // Default to December 2026 (active holiday schedule month)
  const [currentYear, setCurrentYear] = useState(2026);
  const [currentMonth, setCurrentMonth] = useState(11); // 11 is December (0-indexed)
  const [selectedBandFilter, setSelectedBandFilter] = useState<string>('all');
  const [activePreview, setActivePreview] = useState<ActiveBandPreview | null>(null);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const isPinned = activePreview?.isPinned ?? false;

  function handlePrevMonth(): void {
    setActivePreview(null);
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  }

  function handleNextMonth(): void {
    setActivePreview(null);
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  }

  function handleJumpMonth(monthIndex: number, year = 2026): void {
    setActivePreview(null);
    setCurrentMonth(monthIndex);
    setCurrentYear(year);
  }

  function closePopup(): void {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    setActivePreview(null);
    if (isPinned) {
      triggerRef.current?.focus();
    }
  }

  // A hover preview only needs Escape. A pinned pop-up also takes focus, keeps
  // Tab on its one control, and closes on an outside press.
  useEffect(() => {
    if (activePreview === null) {
      return;
    }
    function handleKeyDown(e: KeyboardEvent): void {
      if (e.key === 'Escape') {
        setActivePreview(null);
        if (isPinned) {
          triggerRef.current?.focus();
        }
      } else if (e.key === 'Tab' && isPinned) {
        e.preventDefault();
        closeButtonRef.current?.focus();
      }
    }
    function handlePointerDown(e: PointerEvent): void {
      if (
        isPinned &&
        e.target instanceof Node &&
        popupRef.current?.contains(e.target) !== true
      ) {
        setActivePreview(null);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [activePreview, isPinned]);

  useEffect(() => {
    if (isPinned) {
      closeButtonRef.current?.focus();
    }
  }, [isPinned]);

  // Map dates to events strictly using Pacific calendar parts (immune to visitor timezone shifts)
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const eventsByDate = new Map<number, EventItem[]>();
  events.forEach((evt) => {
    const parts = parsePacificDate(evt.startDateTime);
    if (parts.year === currentYear && parts.month === currentMonth) {
      const existing = eventsByDate.get(parts.day) || [];
      eventsByDate.set(parts.day, [...existing, evt]);
    }
  });

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const monthName = monthNames[currentMonth] || 'November';

  const showPopup = (evt: EventItem, trigger: HTMLButtonElement, pin: boolean): void => {
    if (isPinned && !pin) {
      return;
    }
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }

    const profile = getBandProfileForEvent(evt);
    const isLineDancing = profile.id === 'line-dancing';
    const bandName = evt.performerName || evt.title.replace(/^Live Music:\s*/i, '');
    const parts = parsePacificDate(evt.startDateTime);
    const dateStr = `${parts.monthName} ${parts.day}, ${parts.year}`;

    const timeStr = isLineDancing ? 'Wednesday Evenings' : '6:00 PM – 9:00 PM';

    const rect = trigger.getBoundingClientRect();
    const alignRight = rect.left + 350 > window.innerWidth;
    const showAbove = rect.bottom + 360 > window.innerHeight;

    triggerRef.current = trigger;
    setActivePreview({
      evt,
      bandName,
      genre: profile.genre,
      timeStr,
      stage: isLineDancing ? 'Outdoor Fairway Patio' : 'Fairway Patio Stage (Heated)',
      profile,
      dateStr,
      x: alignRight ? rect.right : rect.left,
      y: showAbove ? rect.top : rect.bottom,
      alignRight,
      showAbove,
      isPinned: pin,
    });
  };

  const handleBandLeave = (): void => {
    if (isPinned) {
      return;
    }
    hoverTimeoutRef.current = setTimeout(() => {
      setActivePreview(null);
    }, 300);
  };

  const handlePreviewEnter = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
  };

  // Derive quick-filter show counts directly from the active schedule so counts never drift
  const countByBandId = new Map<string, number>();
  events.forEach((evt) => {
    const bandId = getBandProfileForEvent(evt).id;
    countByBandId.set(bandId, (countByBandId.get(bandId) ?? 0) + 1);
  });

  const filterOptions = [
    { id: 'all', label: 'All Events', count: events.length, icon: '🎵' },
    { id: 'line-dancing', label: 'Line Dancing (Wed)', count: countByBandId.get('line-dancing') ?? 0, icon: '💃' },
    { id: 'zaremba', label: 'Zaremba', count: countByBandId.get('zaremba') ?? 0, icon: '⚡' },
    { id: 'todd-hines-band', label: 'Todd Hines Band', count: countByBandId.get('todd-hines-band') ?? 0, icon: '🤠' },
    { id: 'captain-kori', label: 'Captain Kori', count: countByBandId.get('captain-kori') ?? 0, icon: '🌊' },
    { id: 'ashwater-saints', label: 'AshWater Saints', count: countByBandId.get('ashwater-saints') ?? 0, icon: '🦅' },
    { id: 'deez-nutz', label: 'Deez Nutz', count: countByBandId.get('deez-nutz') ?? 0, icon: '🔥' },
  ];

  return (
    <Section tone="surface">
      <Container>
        <AnimatedReveal>
          <div className="flex flex-col gap-6">
            {/* Header & Month Navigation */}
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-border pb-6">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-overline uppercase tracking-widest text-brand-primary font-bold">
                    Fall &amp; Winter Live Music Schedule
                  </span>
                </div>
                <Heading level={2} visualLevel="h2">
                  {monthName} {currentYear} Calendar
                </Heading>
                <p className="text-body-sm text-ink-muted mt-1">
                  Line dancing every Wednesday evening &amp; live music every Friday &amp; Saturday night. Tap or hover any event for details.
                </p>
              </div>

              {/* Month Quick-Jump & Navigation Controls */}
              <div className="flex flex-wrap items-center gap-2">
                {/* Month Jump Tabs */}
                <div className="inline-flex rounded-xl bg-surface-sunken p-1 border border-border">
                  <button
                    type="button"
                    onClick={() => handleJumpMonth(9, 2026)} // October
                    aria-pressed={currentMonth === 9 && currentYear === 2026}
                    className={`px-3 py-1.5 rounded-lg text-caption font-bold tracking-wider transition-all cursor-pointer ${
                      currentMonth === 9 && currentYear === 2026
                        ? 'bg-brand text-white shadow-xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    Oct
                  </button>
                  <button
                    type="button"
                    onClick={() => handleJumpMonth(10, 2026)} // November
                    aria-pressed={currentMonth === 10 && currentYear === 2026}
                    className={`px-3 py-1.5 rounded-lg text-caption font-bold tracking-wider transition-all cursor-pointer ${
                      currentMonth === 10 && currentYear === 2026
                        ? 'bg-brand text-white shadow-xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    Nov
                  </button>
                  <button
                    type="button"
                    onClick={() => handleJumpMonth(11, 2026)} // December
                    aria-pressed={currentMonth === 11 && currentYear === 2026}
                    className={`px-3 py-1.5 rounded-lg text-caption font-bold tracking-wider transition-all cursor-pointer ${
                      currentMonth === 11 && currentYear === 2026
                        ? 'bg-brand text-white shadow-xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    Dec
                  </button>
                </div>

                {/* Prev / Next Buttons */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    className="px-3 py-1.5 rounded-xl border border-border bg-surface font-bold text-body-sm text-ink hover:border-brand-primary hover:text-brand-primary transition-all cursor-pointer shadow-xs active:scale-95"
                  >
                    <span aria-hidden="true">‹ </span>Prev
                    <VisuallyHidden> month</VisuallyHidden>
                  </button>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    className="px-3 py-1.5 rounded-xl border border-border bg-surface font-bold text-body-sm text-ink hover:border-brand-primary hover:text-brand-primary transition-all cursor-pointer shadow-xs active:scale-95"
                  >
                    Next<VisuallyHidden> month</VisuallyHidden>
                    <span aria-hidden="true"> ›</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Filter by Performer / Band Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-surface-sunken/60 p-3 rounded-2xl border border-border/80">
              <span className="text-caption uppercase font-bold text-ink-muted tracking-wider px-2">
                Filter by Band:
              </span>
              <div className="flex flex-wrap gap-2">
                {filterOptions.map((opt) => {
                  const isActive = selectedBandFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedBandFilter(opt.id)}
                      aria-pressed={isActive}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-caption font-bold transition-all cursor-pointer border ${
                        isActive
                          ? 'bg-brand-primary text-white border-brand-primary shadow-xs scale-[1.02]'
                          : 'bg-surface text-ink-muted border-border hover:border-ink-muted hover:text-ink'
                      }`}
                    >
                      <span aria-hidden="true">{opt.icon}</span>
                      <span>{opt.label}</span>
                      <span
                        className={`ml-0.5 rounded-full px-1.5 text-xs font-bold ${
                          isActive ? 'bg-white/20 text-white' : 'bg-surface-sunken text-ink-muted'
                        }`}
                      >
                        {opt.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Calendar Grid Container */}
            <div className="w-full overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0 pb-2">
              <div className="min-w-[680px] bg-surface-raised rounded-2xl border border-border shadow-xs overflow-hidden">
                {/* Day of Week Header */}
                <div className="grid grid-cols-7 border-b border-border bg-surface-sunken">
                  {DAYS_OF_WEEK.map((day) => {
                    const isWeekend = day === 'Fri' || day === 'Sat';
                    return (
                      <div
                        key={day}
                        className={`py-3 text-center text-body-sm font-bold uppercase tracking-wider ${
                          isWeekend ? 'text-brand-primary bg-brand-primary/5' : 'text-ink'
                        }`}
                      >
                        {day}
                        {isWeekend ? (
                          <span className="block text-xs font-semibold text-danger">
                            Live Music
                          </span>
                        ) : null}
                      </div>
                    );
                  })}
                </div>

                {/* Day Cells */}
                <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-border">
                  {/* Empty cells before month starts */}
                  {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                    <div key={`empty-${i}`} className="min-h-[105px] p-2 bg-surface-sunken/40" />
                  ))}

                  {/* Days of month */}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const dayNumber = i + 1;
                    const dayEvents = eventsByDate.get(dayNumber) || [];

                    // Day of week for this specific day
                    const dayOfWeek = new Date(currentYear, currentMonth, dayNumber).getDay();
                    const isWednesday = dayOfWeek === 3;
                    const isFridayOrSaturday = dayOfWeek === 5 || dayOfWeek === 6;
                    const firstDayProfile = dayEvents[0] ? getBandProfileForEvent(dayEvents[0]) : null;
                    const isDayLineDancingOnly =
                      dayEvents.length === 1 && firstDayProfile?.id === 'line-dancing';

                    return (
                      <div
                        key={dayNumber}
                        className={`min-h-[105px] p-2 flex flex-col gap-1 transition-colors ${
                          isFridayOrSaturday || isWednesday
                            ? 'bg-surface/90 hover:bg-surface-raised'
                            : 'bg-surface/50'
                        }`}
                      >
                        {/* Day Number Header */}
                        <div className="flex justify-between items-center">
                          <span
                            className={`text-body-sm font-bold w-6 h-6 flex items-center justify-center rounded-full ${
                              isFridayOrSaturday
                                ? 'text-brand-primary bg-brand-primary/10 font-black'
                                : isWednesday && dayEvents.length > 0
                                  ? 'text-info bg-info-subtle font-black'
                                  : 'text-ink'
                            }`}
                          >
                            {dayNumber}
                          </span>
                          {dayEvents.length > 0 ? (
                            <span
                              className={`text-xs font-bold flex items-center gap-1 ${
                                isDayLineDancingOnly ? 'text-info' : 'text-warning'
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full animate-pulse ${
                                  isDayLineDancingOnly ? 'bg-sky-500' : 'bg-amber-500'
                                }`}
                              />
                              {dayEvents.length === 1
                                ? isDayLineDancingOnly
                                  ? 'Wed Night'
                                  : 'Live Act'
                                : `${dayEvents.length} Events`}
                            </span>
                          ) : null}
                        </div>

                        {/* Event Pills (Pure Typography - No Dummy Images) */}
                        <div className="flex flex-col gap-1.5 mt-1">
                          {dayEvents.map((evt) => {
                            const profile = getBandProfileForEvent(evt);
                            const isLineDancing = profile.id === 'line-dancing';
                            const bandName = evt.performerName || evt.title.replace(/^Live Music:\s*/i, '');

                            // Check filter match
                            const matchesFilter =
                              selectedBandFilter === 'all' || profile.id === selectedBandFilter;

                            const isSelected = selectedBandFilter !== 'all' && matchesFilter;
                            const isDimmed = selectedBandFilter !== 'all' && !matchesFilter;

                            return (
                              <button
                                type="button"
                                key={evt.id}
                                aria-haspopup="dialog"
                                onClick={(e) => {
                                  showPopup(evt, e.currentTarget, true);
                                }}
                                onMouseEnter={(e) => {
                                  showPopup(evt, e.currentTarget, false);
                                }}
                                onMouseLeave={handleBandLeave}
                                className={`group relative block w-full text-left rounded-lg px-2 py-1.5 transition-all duration-200 cursor-pointer shadow-xs border ${
                                  isDimmed
                                    ? 'border-border bg-surface-sunken'
                                    : `${profile.colorClasses.bg} ${profile.colorClasses.border} ${profile.colorClasses.hoverBorder} ${profile.colorClasses.glow} hover:scale-[1.02]`
                                } ${isSelected ? 'ring-2 ring-amber-400 scale-[1.04]' : ''}`}
                              >
                                <div className="flex flex-col gap-0.5">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="relative flex h-1.5 w-1.5 shrink-0">
                                      <span
                                        className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                                          isLineDancing ? 'bg-sky-400' : 'bg-amber-400'
                                        }`}
                                      />
                                      <span
                                        className={`relative inline-flex rounded-full h-1.5 w-1.5 ${
                                          isLineDancing ? 'bg-sky-500' : 'bg-amber-500'
                                        }`}
                                      />
                                    </span>
                                    <span className={`text-xs font-bold ${isDimmed ? 'text-ink-muted' : profile.colorClasses.text}`}>
                                      {isLineDancing ? '💃' : '🎸'} {bandName}
                                    </span>
                                  </div>
                                  <span
                                    className={`text-xs font-semibold ${
                                      isDimmed
                                        ? 'text-ink-muted'
                                        : isLineDancing
                                          ? 'text-sky-200'
                                          : 'text-amber-200'
                                    }`}
                                  >
                                    {isLineDancing ? 'Wed evening' : '6 PM'}
                                    <VisuallyHidden>
                                      , {monthName} {dayNumber}
                                    </VisuallyHidden>
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </AnimatedReveal>

        {/* Floating Concert Info Popover (Clean Typography - Zero Dummy Images) */}
        {activePreview ? (
          <div
            ref={popupRef}
            role="dialog"
            aria-modal={isPinned}
            aria-labelledby="event-popup-title"
            aria-describedby="event-popup-details"
            onMouseEnter={handlePreviewEnter}
            onMouseLeave={handleBandLeave}
            style={{
              position: 'fixed',
              top: activePreview.showAbove
                ? `${Math.max(10, activePreview.y - 380)}px`
                : `${Math.min(window.innerHeight - 380, activePreview.y + 10)}px`,
              left: activePreview.alignRight
                ? `${Math.max(10, activePreview.x - 340)}px`
                : `${Math.max(10, Math.min(window.innerWidth - 350, activePreview.x))}px`,
              zIndex: 9999,
            }}
            className="w-[330px] rounded-2xl border-2 border-amber-500/80 bg-[#16120e] shadow-[0_20px_50px_rgba(0,0,0,0.85)] overflow-hidden transition-all duration-200 animate-in fade-in zoom-in-95 pointer-events-auto p-5 flex flex-col gap-3.5 text-left"
          >
            {/* Authentic Band Photo */}
            {activePreview.profile.image ? (
              <div className="relative -mx-5 -mt-5 h-36 w-[calc(100%+2.5rem)] overflow-hidden bg-black/60">
                <img
                  src={activePreview.profile.image.src}
                  alt={activePreview.profile.image.alt || activePreview.bandName}
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#16120e] via-[#16120e]/40 to-transparent" />
                <button
                  ref={closeButtonRef}
                  type="button"
                  aria-label="Close event details"
                  onClick={closePopup}
                  className="absolute top-3 right-3 size-8 rounded-full bg-black/60 text-white/90 hover:bg-black/90 hover:text-white flex items-center justify-center text-xs font-bold transition-all cursor-pointer backdrop-blur-xs border border-white/20"
                >
                  ✕
                </button>
                <span className="absolute bottom-2 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 backdrop-blur-xs text-amber-300 border border-amber-500/50 px-2.5 py-0.5 text-xs font-black uppercase tracking-wider">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
                  Live Patio Concert
                </span>
              </div>
            ) : (
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-black uppercase tracking-wider ${
                    activePreview.profile.id === 'line-dancing'
                      ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full animate-pulse ${
                      activePreview.profile.id === 'line-dancing' ? 'bg-sky-400' : 'bg-amber-400'
                    }`}
                  />
                  {activePreview.profile.id === 'line-dancing' ? 'Weekly Patio Event' : 'Live Patio Concert'}
                </span>
                <button
                  ref={closeButtonRef}
                  type="button"
                  aria-label="Close event details"
                  onClick={closePopup}
                  className="size-8 rounded-full bg-white/10 text-white/80 hover:bg-white/20 hover:text-white flex items-center justify-center text-xs font-bold transition-all cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Band Name & Date */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                {activePreview.dateStr}
              </span>
              <h3 id="event-popup-title" className="font-display text-xl font-bold text-white leading-tight mt-0.5">
                {activePreview.bandName}
              </h3>
              <p className="text-xs text-amber-200/90 font-medium mt-0.5">
                {activePreview.genre}
              </p>
            </div>

            <div id="event-popup-details" className="flex flex-col gap-3.5">
            {/* Timing & Stage Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs py-2 border-y border-white/10">
              <div className="flex flex-col">
                <span className="text-xs uppercase font-bold text-amber-400">
                  {activePreview.profile.id === 'line-dancing' ? 'Schedule' : 'Showtime'}
                </span>
                <span className="font-bold text-white">{activePreview.timeStr}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs uppercase font-bold text-amber-400">Location</span>
                <span className="font-bold text-white">{activePreview.stage}</span>
              </div>
            </div>

            <p className="text-xs text-stone-300 leading-relaxed">
              {activePreview.evt.summary || activePreview.profile.description}
            </p>

            {/* Footer Features */}
            <div className="flex items-center justify-between pt-1 text-xs">
              <span className="font-bold text-emerald-400 flex items-center gap-1">
                ✓ Free Admission
              </span>
              <span className="text-amber-300/90 font-semibold">
                Heated Outdoor Seating
              </span>
            </div>
            </div>
          </div>
        ) : null}
      </Container>
    </Section>
  );
}
