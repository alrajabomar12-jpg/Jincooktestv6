export interface Reservation {
  id: string;
  customerName: string;
  phone: string;
  time: string;
  partySize: string;
  type: "reservation" | "order";
  status: "pending" | "arrived" | "finished";
}

const STORAGE_KEY = "jincook-reservations";
const SLOT_STATUS_KEY = "jincook-slot-status";
const SETTINGS_KEY = "jincook-settings";
const CUSTOM_SLOTS_KEY = "jincook-custom-slots";
const REMOVED_SLOTS_KEY = "jincook-removed-slots";

export interface SlotStatusMap {
  [time: string]: { manuallyClosed: boolean; capOverridden: boolean };
}

export interface Settings {
  openTime: string;
  closeTime: string;
}

const DEFAULT_SETTINGS: Settings = {
  openTime: "11:30",
  closeTime: "21:30",
};

/* ─── 12-Hour Formatting ─── */

/** Convert "HH:MM" 24h to "H:MM AM/PM" (e.g. "17:30" → "5:30 PM"). */
export function formatTo12Hour(time24: string): string {
  const [h, m] = time24.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

/* ─── Settings ─── */

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    /* corrupted */
  }
  return { ...DEFAULT_SETTINGS };
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

/* ─── Slot Statuses (manual open/close) ─── */

export function loadSlotStatuses(): SlotStatusMap {
  try {
    const raw = localStorage.getItem(SLOT_STATUS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* corrupted */
  }
  return {};
}

export function saveSlotStatuses(statuses: SlotStatusMap): void {
  localStorage.setItem(SLOT_STATUS_KEY, JSON.stringify(statuses));
}

/* ─── Custom Slots (staff-added time blocks) ─── */

export function loadCustomSlots(): string[] {
  try {
    const raw = localStorage.getItem(CUSTOM_SLOTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* corrupted */
  }
  return [];
}

export function saveCustomSlots(slots: string[]): void {
  localStorage.setItem(CUSTOM_SLOTS_KEY, JSON.stringify(slots));
}

/* ─── Removed Slots (staff-deleted from the auto-generated list) ─── */

export function loadRemovedSlots(): string[] {
  try {
    const raw = localStorage.getItem(REMOVED_SLOTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* corrupted */
  }
  return [];
}

export function saveRemovedSlots(slots: string[]): void {
  localStorage.setItem(REMOVED_SLOTS_KEY, JSON.stringify(slots));
}

/* ─── Reservations ─── */

export function loadReservations(): Reservation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      return data.map((r: any) => ({
        id: r.id,
        customerName: r.customerName,
        phone: r.phone,
        time: r.time,
        partySize: r.partySize,
        type: r.type || "reservation",
        status: r.status || (r.finished ? "finished" : "pending"),
      }));
    }
  } catch {
    /* corrupted */
  }
  return [];
}

export function saveReservations(reservations: Reservation[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reservations));
}

/* ─── Slot helpers ─── */

/** Round a time string down to the nearest 30-min block. */
export function normalizeToSlot(time: string): string {
  const [h, m] = time.split(":").map(Number);
  if (isNaN(h) || isNaN(m)) return time; // safety
  const total = h * 60 + m;
  const rounded = Math.floor(total / 30) * 30;
  const nh = Math.floor(rounded / 60);
  const nm = rounded % 60;
  return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}`;
}

/** Generate all 30-min slots between open and close (exclusive of close). */
export function generateSlots(openTime: string, closeTime: string): string[] {
  const [oh, om] = openTime.split(":").map(Number);
  const [ch, cm] = closeTime.split(":").map(Number);
  if (isNaN(oh) || isNaN(om) || isNaN(ch) || isNaN(cm)) return [];
  const openMin = oh * 60 + om;
  const closeMin = ch * 60 + cm;
  const slots: string[] = [];
  for (let m = openMin; m < closeMin; m += 30) {
    const h = Math.floor(m / 60);
    const min = m % 60;
    slots.push(
      `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`
    );
  }
  return slots;
}

/** The full active slot list: generated ∪ custom \ removed, sorted. */
export function getAllActiveSlots(): string[] {
  const settings = loadSettings();
  const generated = generateSlots(settings.openTime, settings.closeTime);
  const custom = loadCustomSlots();
  const removed = loadRemovedSlots();

  // Merge, deduplicate, exclude removed
  const all = [...new Set([...generated, ...custom])].filter(
    (s) => !removed.includes(s)
  );
  all.sort();
  return all;
}

/** Add a new custom 30-min block. Returns false if it already exists. */
export function addCustomSlot(rawTime: string): boolean {
  const slot = normalizeToSlot(rawTime);
  const active = getAllActiveSlots();
  if (active.includes(slot)) return false; // already present

  const custom = loadCustomSlots();
  custom.push(slot);
  saveCustomSlots(custom);

  // If it was previously removed, un-remove it
  const removed = loadRemovedSlots().filter((s) => s !== slot);
  saveRemovedSlots(removed);

  return true;
}

/** Permanently remove a slot from the active schedule. */
export function removeSlot(slot: string): void {
  const normalized = normalizeToSlot(slot);

  // If it's a custom slot, delete from custom list
  const custom = loadCustomSlots().filter((s) => s !== normalized);
  saveCustomSlots(custom);

  // If it's (or was) a generated slot, mark as removed
  const removed = loadRemovedSlots();
  if (!removed.includes(normalized)) {
    removed.push(normalized);
    saveRemovedSlots(removed);
  }

  // Clean up any manual-close status for this slot
  const statuses = loadSlotStatuses();
  delete statuses[normalized];
  saveSlotStatuses(statuses);
}

/** Count active (non-finished) reservations in a given 30-min slot. */
export function getActiveCountForSlot(time: string): number {
  return loadReservations().filter(
    (r) => r.time === time && r.status !== "finished"
  ).length;
}

/** Is this slot open for public booking? (not manually closed, not at cap unless overridden) */
export function isSlotPubliclyAvailable(time: string): boolean {
  const statuses = loadSlotStatuses();
  const entry = statuses[time];
  if (entry?.manuallyClosed) return false;
  if (getActiveCountForSlot(time) >= 3 && !entry?.capOverridden) return false;
  return true;
}

/** Is this slot manually closed by staff? */
export function isSlotManuallyClosed(time: string): boolean {
  return !!loadSlotStatuses()[time]?.manuallyClosed;
}

/** Is the auto-cap overridden by staff for this slot? */
export function isSlotCapOverridden(time: string): boolean {
  return !!loadSlotStatuses()[time]?.capOverridden;
}

/**
 * 3-way cycle for a slot's staff-controlled state:
 *   Closed → Reopen → Open
 *   Full (auto-capped) → Reopen Override → Open (overridden)
 *   Open / Overridden → Close
 * Returns the new display status.
 */
export function cycleSlotState(time: string): "open" | "full" | "closed" {
  const statuses = loadSlotStatuses();
  const entry = statuses[time] || { manuallyClosed: false, capOverridden: false };
  const count = getActiveCountForSlot(time);
  const isFull = count >= 3;

  if (entry.manuallyClosed) {
    // Currently manually closed → reopen fully
    entry.manuallyClosed = false;
    entry.capOverridden = false;
  } else if (isFull && !entry.capOverridden) {
    // Currently auto-capped (full) → override the cap (reopen)
    entry.capOverridden = true;
    entry.manuallyClosed = false;
  } else {
    // Currently open (or open via override) → close it
    entry.manuallyClosed = true;
    entry.capOverridden = false;
  }

  statuses[time] = entry;
  saveSlotStatuses(statuses);
  return getSlotDisplayStatus(time);
}

/** Get a display-friendly status string for a slot. */
export function getSlotDisplayStatus(
  time: string
): "open" | "full" | "closed" {
  if (isSlotManuallyClosed(time)) return "closed";
  if (getActiveCountForSlot(time) >= 3 && !isSlotCapOverridden(time))
    return "full";
  return "open";
}

/* ─── Add reservation ─── */

export function tryAddReservation(
  entry: Omit<Reservation, "id" | "status">,
  bypassAutoCap = false
): { success: boolean; error?: string; autoClosedSlot?: string } {
  const slot = normalizeToSlot(entry.time);
  const normalizedEntry = { ...entry, time: slot };

  // Always respect manual closures
  if (isSlotManuallyClosed(slot)) {
    return { success: false, error: "This time slot is currently closed." };
  }

  // Auto-cap check (can be bypassed by staff or overridden by cap override)
  if (!bypassAutoCap && getActiveCountForSlot(slot) >= 3 && !isSlotCapOverridden(slot)) {
    return { success: false, error: "This time slot is fully booked." };
  }

  const newRes: Reservation = {
    ...normalizedEntry,
    id: crypto.randomUUID(),
    status: "pending",
  };

  const all = loadReservations();
  all.unshift(newRes);
  saveReservations(all);

  // Did this push the slot to exactly 3?
  const count = getActiveCountForSlot(slot);
  const autoClosedSlot = count >= 3 ? slot : undefined;

  window.dispatchEvent(
    new CustomEvent("jincook-data-updated", { detail: { autoClosedSlot } })
  );
  return { success: true, autoClosedSlot };
}

/** Legacy-friendly wrapper for internal use. */
export function addEntry(
  entry: Omit<Reservation, "id" | "status"> & { finished?: boolean }
): { success: boolean; error?: string; autoClosedSlot?: string } {
  const { finished, ...rest } = entry;
  const result = tryAddReservation(rest, true);
  if (result.success && finished) {
    const all = loadReservations();
    const idx = all.findIndex(
      (r) =>
        r.customerName === rest.customerName &&
        r.phone === rest.phone &&
        r.time === normalizeToSlot(rest.time) &&
        r.status === "pending"
    );
    if (idx !== -1) {
      all[idx].status = "finished";
      saveReservations(all);
    }
  }
  return result;
}
