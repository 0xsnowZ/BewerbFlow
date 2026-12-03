import { ApplicationRecord, DripConfig } from "@/lib/schemas";

const BERLIN_TZ = "Europe/Berlin";

function getBerlinParts(date: Date) {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: BERLIN_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const parts = formatter.formatToParts(date);
  const map: Record<string, string> = {};
  for (const p of parts) map[p.type] = p.value;
  return {
    dayKey: `${map.year}-${map.month}-${map.day}`,
    weekday: map.weekday,
    hour: parseInt(map.hour || "0", 10),
    minute: parseInt(map.minute || "0", 10),
  };
}

/**
 * Advance a candidate timestamp into the next valid German business-hours slot
 * (Mon-Fri 07:30-17:30 Europe/Berlin) while respecting dailyCap.
 */
export function snapToBusinessWindow(
  rawDate: Date,
  config: DripConfig,
  sentCountsByDay: Map<string, number>
): Date {
  let cursor = new Date(rawDate.getTime());

  for (let guard = 0; guard < 120; guard++) {
    const { dayKey, weekday, hour, minute } = getBerlinParts(cursor);
    const totalMinutes = hour * 60 + minute;
    const isWeekend = weekday === "Sat" || weekday === "Sun";
    const dailyUsed = sentCountsByDay.get(dayKey) || 0;

    if (dailyUsed >= config.dailyCap) {
      cursor = new Date(cursor.getTime() + 12 * 60 * 60 * 1000);
      continue;
    }

    if (!config.businessHoursOnly) {
      return cursor;
    }

    if (isWeekend) {
      cursor = new Date(cursor.getTime() + 8 * 60 * 60 * 1000);
      continue;
    }

    if (totalMinutes < 7 * 60 + 30) {
      const diffMins = 7 * 60 + 30 - totalMinutes;
      cursor = new Date(cursor.getTime() + diffMins * 60 * 1000);
      continue;
    }

    if (totalMinutes > 17 * 60 + 30) {
      // Jump safely to next morning ~07:30 CET/CEST
      const diffMins = 24 * 60 - totalMinutes + 7 * 60 + 30;
      cursor = new Date(cursor.getTime() + diffMins * 60 * 1000);
      continue;
    }

    return cursor;
  }

  return cursor;
}

export function calculateStaggeredSchedule(
  itemsCount: number,
  config: DripConfig,
  now = new Date(),
  existingApplications: ApplicationRecord[] = [],
  rng: () => number = Math.random
): string[] {
  const sentCountsByDay = new Map<string, number>();

  for (const app of existingApplications) {
    const refIso = app.sentAt || app.scheduledAt;
    if (!refIso) continue;
    const { dayKey } = getBerlinParts(new Date(refIso));
    sentCountsByDay.set(dayKey, (sentCountsByDay.get(dayKey) || 0) + 1);
  }

  const minGap = Math.min(config.minGapMinutes, config.maxGapMinutes);
  const maxGap = Math.max(config.minGapMinutes, config.maxGapMinutes);
  const schedule: string[] = [];
  let cursor = new Date(now.getTime() + 60 * 1000);

  for (let i = 0; i < itemsCount; i++) {
    const slot = snapToBusinessWindow(cursor, config, sentCountsByDay);
    const { dayKey } = getBerlinParts(slot);
    sentCountsByDay.set(dayKey, (sentCountsByDay.get(dayKey) || 0) + 1);
    schedule.push(slot.toISOString());

    const jitterMinutes = minGap + rng() * Math.max(0, maxGap - minGap);
    cursor = new Date(slot.getTime() + Math.round(jitterMinutes * 60 * 1000));
  }

  return schedule;
}

export function needsFollowUpReminder(app: ApplicationRecord, nowMs = Date.now()): boolean {
  if (app.status !== "sent" || !app.sentAt) return false;
  const sentMs = new Date(app.sentAt).getTime();
  if (!Number.isFinite(sentMs)) return false;
  const tenDaysMs = 10 * 24 * 60 * 60 * 1000;
  return nowMs - sentMs >= tenDaysMs;
}
