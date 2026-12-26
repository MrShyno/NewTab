"use client";

import { useMemo, useState } from "react";
import { getJalaliEvents } from "@/lib/calendar/events";
import {
  dateToJalali,
  jalaliMonthLength,
  jalaliMonthStartWeekday,
  PERSIAN_MONTHS,
  PERSIAN_WEEKDAYS,
  toPersianDigits,
  type JalaliDate,
} from "@/lib/calendar/jalali";

type Props = {
  now: Date | null;
};

export function PersianCalendar({ now }: Props) {
  const today = useMemo<JalaliDate | null>(
    () => (now ? dateToJalali(now) : null),
    [now],
  );

  const [viewOffset, setViewOffset] = useState(0);
  const [selected, setSelected] = useState<JalaliDate | null>(null);

  const view = useMemo(() => {
    const base = today ?? { jy: 1405, jm: 1, jd: 1 };
    const totalMonths = base.jy * 12 + (base.jm - 1) + viewOffset;
    const jy = Math.floor(totalMonths / 12);
    const jm = (totalMonths % 12) + 1;
    return { jy, jm };
  }, [today, viewOffset]);

  const startWeekday = jalaliMonthStartWeekday(view.jy, view.jm);
  const daysInMonth = jalaliMonthLength(view.jy, view.jm);

  const selectedEvents = selected
    ? getJalaliEvents(selected.jm, selected.jd)
    : [];

  function toggleDay(day: number) {
    if (
      selected &&
      selected.jy === view.jy &&
      selected.jm === view.jm &&
      selected.jd === day
    ) {
      setSelected(null);
      return;
    }
    setSelected({ jy: view.jy, jm: view.jm, jd: day });
  }

  return (
    <div className="pcal glass-inset" dir="rtl" aria-label="تقویم فارسی">
      <div className="pcal-header">
        <button
          type="button"
          className="pcal-nav"
          aria-label="ماه قبل"
          onClick={() => setViewOffset((v) => v - 1)}
        >
          ‹
        </button>
        <div className="pcal-title">
          <span>{PERSIAN_MONTHS[view.jm - 1]}</span>
          <span>{toPersianDigits(view.jy)}</span>
          {viewOffset !== 0 ? (
            <button
              type="button"
              className="pcal-today-btn"
              onClick={() => setViewOffset(0)}
            >
              امروز
            </button>
          ) : null}
        </div>
        <button
          type="button"
          className="pcal-nav"
          aria-label="ماه بعد"
          onClick={() => setViewOffset((v) => v + 1)}
        >
          ›
        </button>
      </div>

      <div className="pcal-weekdays" aria-hidden="true">
        {PERSIAN_WEEKDAYS.map((label, idx) => (
          <span
            key={label}
            className={`pcal-weekday${idx === 6 ? " is-friday" : ""}`}
          >
            {label}
          </span>
        ))}
      </div>

      <div className="pcal-grid">
        {Array.from({ length: startWeekday }, (_, idx) => (
          <span key={`empty-${idx}`} className="pcal-empty" />
        ))}
        {Array.from({ length: daysInMonth }, (_, idx) => {
          const day = idx + 1;
          const weekday = (startWeekday + idx) % 7;
          const events = getJalaliEvents(view.jm, day);
          const isFriday = weekday === 6;
          const isHoliday = isFriday || events.some((e) => e.holiday);
          const isToday = Boolean(
            today &&
              today.jy === view.jy &&
              today.jm === view.jm &&
              today.jd === day,
          );
          const isSelected = Boolean(
            selected &&
              selected.jy === view.jy &&
              selected.jm === view.jm &&
              selected.jd === day,
          );

          return (
            <button
              key={day}
              type="button"
              className={[
                "pcal-day",
                isToday ? "is-today" : "",
                isHoliday ? "is-holiday" : "",
                isSelected ? "is-selected" : "",
                events.length > 0 ? "has-event" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              aria-pressed={isSelected}
              onClick={() => toggleDay(day)}
            >
              <span>{toPersianDigits(day)}</span>
              {events.length > 0 ? <i className="pcal-dot" aria-hidden="true" /> : null}
            </button>
          );
        })}
      </div>

      {selected ? (
        <div className="pcal-events" role="region" aria-label="مناسبت‌های روز">
          <div className="pcal-events-head">
            <span>
              {toPersianDigits(selected.jd)} {PERSIAN_MONTHS[selected.jm - 1]}{" "}
              {toPersianDigits(selected.jy)}
            </span>
            <button
              type="button"
              className="pcal-events-close"
              aria-label="بستن مناسبت‌ها"
              onClick={() => setSelected(null)}
            >
              ✕
            </button>
          </div>
          {selectedEvents.length > 0 ? (
            <ul className="pcal-events-list">
              {selectedEvents.map((ev) => (
                <li
                  key={ev.title}
                  className={ev.holiday ? "is-holiday" : undefined}
                >
                  {ev.title}
                </li>
              ))}
            </ul>
          ) : (
            <div className="pcal-events-empty">بدون مناسبت ثبت‌شده</div>
          )}
        </div>
      ) : null}
    </div>
  );
}
