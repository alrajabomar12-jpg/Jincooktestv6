import { useState, useEffect, useCallback, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  LogOut,
  Plus,
  X,
  ClipboardList,
  Clock,
  Users,
  Phone,
  ShoppingBag,
  CalendarDays,
  CheckCircle2,
  UserCheck,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Settings2,
  Trash2,
  PlusCircle,
} from "lucide-react";
import {
  type Reservation,
  type Settings,
  loadReservations,
  saveReservations,
  loadSettings,
  saveSettings,
  loadSlotStatuses,
  getAllActiveSlots,
  getActiveCountForSlot,
  getSlotDisplayStatus,
  isSlotManuallyClosed,
  isSlotCapOverridden,
  cycleSlotState,
  addCustomSlot,
  removeSlot,
  normalizeToSlot,
  tryAddReservation,
  formatTo12Hour,
} from "@/lib/reservations";

interface ManagerDashboardProps {
  onLogout: () => void;
}

/* ── Audio ding helper (Web Audio API synth) ── */

function playDing() {
  try {
    const ctx = new (window.AudioContext ||
      (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.type = "sine";
    const now = ctx.currentTime;
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(1100, now + 0.12);
    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

    osc.start(now);
    osc.stop(now + 0.3);
  } catch {
    // audio not available
  }
}

/* ── Component ── */

export default function ManagerDashboard({ onLogout }: ManagerDashboardProps) {
  const [reservations, setReservations] = useState<Reservation[]>(() =>
    loadReservations()
  );
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [slotStatuses, setSlotStatuses] = useState(() => loadSlotStatuses());
  const [showSlotGrid, setShowSlotGrid] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [customSlotInput, setCustomSlotInput] = useState("");
  const [customSlotMsg, setCustomSlotMsg] = useState<{
    text: string;
    ok: boolean;
  } | null>(null);
  const [removingIds, setRemovingIds] = useState<Set<string>>(new Set());

  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    time: "",
    partySize: "",
    type: "reservation" as "reservation" | "order",
  });

  // Refs
  const listRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const prevResIds = useRef<Set<string>>(new Set());
  const pulseRef = useRef<Set<string>>(new Set());
  const prevReservationHash = useRef<string>("");
  const dingedSlots = useRef<Set<string>>(new Set());

  /* ── Data sync ── */

  useEffect(() => {
    const handler = (e?: Event) => {
      setReservations(loadReservations());
      setSlotStatuses(loadSlotStatuses());

      const detail = (e as CustomEvent)?.detail;
      if (detail?.autoClosedSlot && !dingedSlots.current.has(detail.autoClosedSlot)) {
        dingedSlots.current.add(detail.autoClosedSlot);
        playDing();
      }
    };
    window.addEventListener("jincook-data-updated", handler);
    return () => window.removeEventListener("jincook-data-updated", handler);
  }, []);

  useEffect(() => {
    saveReservations(reservations);
  }, [reservations]);

  /* ── Background live-polling engine (every 2.5 s) ── */

  useEffect(() => {
    const interval = setInterval(() => {
      const fresh = loadReservations();
      const freshStatuses = loadSlotStatuses();

      // Build a stable hash of the current reservation state
      const hash = JSON.stringify(
        fresh.map((r) => ({ id: r.id, status: r.status, time: r.time }))
      );

      if (hash !== prevReservationHash.current) {
        prevReservationHash.current = hash;
        setReservations(fresh);
        setSlotStatuses(freshStatuses);

        // Check for newly auto-closed slots (hit exactly 3)
        const activeSlots = getAllActiveSlots();
        for (const slot of activeSlots) {
          const count = getActiveCountForSlot(slot);
          const closed = isSlotManuallyClosed(slot);
          const overridden = isSlotCapOverridden(slot);

          if (
            count >= 3 &&
            !closed &&
            !overridden &&
            !dingedSlots.current.has(slot)
          ) {
            dingedSlots.current.add(slot);
            playDing();
          }

          // Clear ding tracking when slot drops below cap or is overridden
          if (count < 3 || closed || overridden) {
            dingedSlots.current.delete(slot);
          }
        }
      }
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  /* ── Track new card IDs for drop-in animation ── */

  useEffect(() => {
    const currentIds = new Set(reservations.map((r) => r.id));
    const prevIds = prevResIds.current;
    const newIds = new Set([...currentIds].filter((id) => !prevIds.has(id)));
    pulseRef.current = new Set([...newIds]);
    prevResIds.current = currentIds;
    const t = setTimeout(() => {
      pulseRef.current = new Set();
    }, 700);
    return () => clearTimeout(t);
  }, [reservations]);

  /* ── Slots (reactive) ── */

  const slots = getAllActiveSlots();

  /* ── Actions ── */

  const markArrived = useCallback((id: string) => {
    setReservations((prev) =>
      prev.map((r) =>
        r.id === id && r.status === "pending" ? { ...r, status: "arrived" } : r
      )
    );
  }, []);

  const markFinished = useCallback((id: string) => {
    setReservations((prev) =>
      prev.map((r) =>
        r.id === id && r.status !== "finished"
          ? { ...r, status: "finished" }
          : r
      )
    );
  }, []);

  const deleteReservation = useCallback((id: string) => {
    // Start exit animation, then remove from state
    setRemovingIds((prev) => new Set(prev).add(id));
    setTimeout(() => {
      setReservations((prev) => prev.filter((r) => r.id !== id));
      setRemovingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 350);
  }, []);

  const addReservation = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!form.customerName.trim() || !form.phone.trim() || !form.time)
        return;

      const slot = normalizeToSlot(form.time);
      const result = tryAddReservation(
        {
          customerName: form.customerName.trim(),
          phone: form.phone.trim(),
          time: form.time,
          partySize: form.partySize || "1",
          type: form.type,
        },
        true
      );

      if (result.success) {
        setForm({
          customerName: "",
          phone: "",
          time: "",
          partySize: "",
          type: "reservation",
        });
        setReservations(loadReservations());
        setSlotStatuses(loadSlotStatuses());
        if (result.autoClosedSlot && !dingedSlots.current.has(result.autoClosedSlot)) {
          dingedSlots.current.add(result.autoClosedSlot);
          playDing();
        }
      }
    },
    [form]
  );

  const handleToggleSlot = useCallback((slot: string) => {
    cycleSlotState(slot);
    setSlotStatuses(loadSlotStatuses());
    // Clear ding tracking for this slot since staff took action
    dingedSlots.current.delete(slot);
  }, []);

  const handleRemoveSlot = useCallback((slot: string) => {
    removeSlot(slot);
    setSlotStatuses(loadSlotStatuses());
  }, []);

  const handleQuickBook = useCallback((slot: string) => {
    setForm((f) => ({ ...f, time: slot }));
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => {
      formRef.current?.classList.add("jc-highlight");
      setTimeout(() => formRef.current?.classList.remove("jc-highlight"), 800);
    }, 100);
  }, []);

  const handleAddCustomSlot = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!customSlotInput) return;

      const added = addCustomSlot(customSlotInput);
      if (added) {
        setCustomSlotMsg({ text: "Slot added successfully!", ok: true });
        setCustomSlotInput("");
      } else {
        const slot = normalizeToSlot(customSlotInput);
        setCustomSlotMsg({
          text: `${formatTo12Hour(slot)} already exists in the schedule.`,
          ok: false,
        });
      }
      setTimeout(() => setCustomSlotMsg(null), 3000);
    },
    [customSlotInput]
  );

  const handleSettingsSave = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      saveSettings(settings);
      setSlotStatuses(loadSlotStatuses());
      setShowSettings(false);
    },
    [settings]
  );

  /* ── Derived counts ── */

  const activeCount = reservations.filter(
    (r) => r.status !== "finished"
  ).length;
  const finishedCount = reservations.filter(
    (r) => r.status === "finished"
  ).length;
  const arrivedCount = reservations.filter(
    (r) => r.status === "arrived"
  ).length;
  const orderCount = reservations.filter((r) => r.type === "order").length;

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* ── Header ── */}
      <header className="sticky top-0 z-40 bg-[#0d0d0d]/95 backdrop-blur-md border-b border-white/[0.06]">
        <div className="mx-auto max-w-6xl px-6 sm:px-8 lg:px-12 flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-lg bg-[#D32F2F]/10 flex items-center justify-center">
              <ClipboardList className="size-4 text-[#D32F2F]" />
            </div>
            <h1 className="text-base font-bold text-white tracking-tight">
              Dashboard
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="jc-btn-lift inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm font-medium rounded-lg border border-white/[0.08] px-4 py-2 transition-colors cursor-pointer"
            >
              <Settings2 className="size-4" />
              <span className="hidden sm:inline">Settings</span>
            </button>
            <button
              onClick={onLogout}
              className="jc-btn-lift inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm font-medium rounded-lg border border-white/[0.08] px-4 py-2 transition-colors cursor-pointer"
            >
              <LogOut className="size-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 sm:px-8 lg:px-12 py-10">
        {/* ── Stats row ── */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-10">
          {[
            { label: "Total", value: reservations.length, color: "text-white" },
            {
              label: "Pending",
              value: activeCount - arrivedCount,
              color: "text-[#F59E0B]",
            },
            { label: "Arrived", value: arrivedCount, color: "text-[#3B82F6]" },
            {
              label: "Finished",
              value: finishedCount,
              color: "text-[#22C55E]",
            },
            { label: "Orders", value: orderCount, color: "text-[#F59E0B]" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-[#111111] border border-white/[0.05] rounded-2xl p-4"
            >
              <p className="text-gray-500 text-[11px] font-semibold uppercase tracking-wider">
                {stat.label}
              </p>
              <p className={`text-2xl sm:text-3xl font-bold mt-1.5 ${stat.color}`}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* ── Reservation Settings Panel ── */}
        {showSettings && (
          <div className="bg-[#111111] border border-white/[0.06] rounded-2xl p-6 sm:p-8 mb-10 jc-slot-grid-enter space-y-10">
            {/* Section 1: Business Hours */}
            <div>
              <h2 className="text-white font-bold text-lg flex items-center gap-2 mb-1">
                <Settings2 className="size-4 text-[#D32F2F]" />
                Business Hours
              </h2>
              <p className="text-gray-500 text-xs mb-6">
                Set the opening and closing window. Slots are generated in
                30-minute increments.
              </p>
              <form
                onSubmit={handleSettingsSave}
                className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] items-end"
              >
                <div>
                  <label className="block text-gray-400 text-[11px] font-semibold uppercase tracking-wider mb-1.5">
                    Open Time
                  </label>
                  <Input
                    type="time"
                    value={settings.openTime}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, openTime: e.target.value }))
                    }
                    className="bg-[#0a0a0a] border-white/[0.08] text-white [color-scheme:dark] focus-visible:ring-[#D32F2F] h-11 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 text-[11px] font-semibold uppercase tracking-wider mb-1.5">
                    Close Time
                  </label>
                  <Input
                    type="time"
                    value={settings.closeTime}
                    onChange={(e) =>
                      setSettings((s) => ({
                        ...s,
                        closeTime: e.target.value,
                      }))
                    }
                    className="bg-[#0a0a0a] border-white/[0.08] text-white [color-scheme:dark] focus-visible:ring-[#D32F2F] h-11 rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  className="jc-btn-lift bg-[#D32F2F] hover:bg-[#C62828] text-white font-semibold text-sm rounded-lg px-6 h-11 cursor-pointer"
                >
                  Save Hours
                </button>
              </form>
            </div>

            {/* Section 2: Add Custom Slot */}
            <div className="border-t border-white/[0.05] pt-8">
              <h3 className="text-white font-bold text-base flex items-center gap-2 mb-1">
                <PlusCircle className="size-4 text-[#D32F2F]" />
                Add Custom Time Slot
              </h3>
              <p className="text-gray-500 text-xs mb-5">
                Manually inject a 30-minute block into the schedule. It will
                appear instantly in the slot grid and public dropdown.
              </p>
              <form
                onSubmit={handleAddCustomSlot}
                className="flex items-end gap-3 flex-wrap"
              >
                <div>
                  <label className="block text-gray-400 text-[11px] font-semibold uppercase tracking-wider mb-1.5">
                    Slot Time
                  </label>
                  <Input
                    type="time"
                    value={customSlotInput}
                    onChange={(e) => {
                      setCustomSlotInput(e.target.value);
                      setCustomSlotMsg(null);
                    }}
                    className="bg-[#0a0a0a] border-white/[0.08] text-white [color-scheme:dark] focus-visible:ring-[#D32F2F] h-11 w-40 rounded-lg"
                    step="1800"
                  />
                </div>
                <button
                  type="submit"
                  className="jc-btn-lift bg-[#22C55E] hover:bg-[#16A34A] text-white font-semibold text-sm rounded-lg px-5 h-11 cursor-pointer inline-flex items-center gap-1.5"
                >
                  <PlusCircle className="size-4" />
                  Add Time Slot
                </button>
                {customSlotMsg && (
                  <span
                    className={`text-xs font-medium ${
                      customSlotMsg.ok ? "text-[#22C55E]" : "text-[#F59E0B]"
                    }`}
                  >
                    {customSlotMsg.text}
                  </span>
                )}
              </form>
            </div>
          </div>
        )}

        {/* ── 30-Min Block Grid ── */}
        <div className="bg-[#111111] border border-white/[0.06] rounded-2xl p-6 sm:p-8 mb-10">
          <button
            onClick={() => setShowSlotGrid(!showSlotGrid)}
            className="flex items-center justify-between w-full text-left mb-5"
          >
            <div>
              <h2 className="text-white font-bold text-lg flex items-center gap-2">
                <Clock className="size-4 text-[#D32F2F]" />
                Time Slots
                <span className="text-gray-500 text-sm font-normal ml-1.5">
                  ({slots.length} slots)
                </span>
              </h2>
              <p className="text-gray-500 text-xs mt-1">
                Each slot caps at 3 bookings. Quick book, close, or remove
                individual slots.
              </p>
            </div>
            {showSlotGrid ? (
              <ChevronUp className="size-5 text-gray-500" />
            ) : (
              <ChevronDown className="size-5 text-gray-500" />
            )}
          </button>

          {showSlotGrid && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {slots.length === 0 && (
                <div className="col-span-full text-center py-10 text-gray-500 text-sm">
                  No time slots configured. Add slots in Settings or adjust
                  business hours.
                </div>
              )}
              {slots.map((slot) => {
                const count = getActiveCountForSlot(slot);
                const displayStatus = getSlotDisplayStatus(slot);
                const manuallyClosed = isSlotManuallyClosed(slot);
                const capReached = count >= 3;
                const capOverridden = isSlotCapOverridden(slot);

                let statusDot = "bg-[#22C55E]";
                let badgeLabel = "Open";
                if (manuallyClosed) {
                  statusDot = "bg-[#EF4444]";
                  badgeLabel = "Closed";
                } else if (capReached && !capOverridden) {
                  statusDot = "bg-[#F59E0B]";
                  badgeLabel = "Full";
                }

                // Button label & style based on slot state
                let toggleLabel = "Close";
                let toggleStyle =
                  "bg-white/[0.03] text-gray-500 border-white/[0.05] hover:bg-white/[0.06] hover:text-white";
                if (manuallyClosed) {
                  toggleLabel = "↻ Reopen";
                  toggleStyle =
                    "bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/20 hover:bg-[#22C55E]/20";
                } else if (capReached && !capOverridden) {
                  toggleLabel = "↻ Reopen Override";
                  toggleStyle =
                    "bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/20 hover:bg-[#F59E0B]/20";
                }

                return (
                  <div
                    key={slot}
                    className="jc-slot-grid-enter flex flex-col gap-3 bg-[#0a0a0a] border border-white/[0.05] rounded-xl p-4"
                  >
                    {/* Time + status */}
                    <div className="flex items-center justify-between">
                      <span className="text-white font-bold text-sm">
                        {formatTo12Hour(slot)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span
                          className={`inline-block size-1.5 rounded-full ${statusDot}`}
                        />
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                          {badgeLabel}
                        </span>
                      </span>
                    </div>

                    {/* Booking count */}
                    <div className="text-xs text-gray-500 font-medium">
                      <span
                        className={
                          capReached
                            ? "text-[#F59E0B] font-bold"
                            : "text-white"
                        }
                      >
                        {count}
                      </span>
                      <span> / 3 Booked</span>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-col gap-1.5 mt-auto">
                      <button
                        onClick={() => handleQuickBook(slot)}
                        className="jc-btn-lift w-full text-[11px] font-semibold tracking-wide rounded-lg px-2 py-1.5 transition-colors cursor-pointer bg-[#3B82F6]/10 text-[#60A5FA] border border-[#3B82F6]/15 hover:bg-[#3B82F6]/20"
                      >
                        <PlusCircle className="size-3 inline mr-1" />
                        Quick Book
                      </button>
                      <button
                        onClick={() => handleToggleSlot(slot)}
                        className={`jc-btn-lift w-full text-[10px] font-semibold uppercase tracking-wider rounded-lg px-2 py-1.5 border transition-colors cursor-pointer ${toggleStyle}`}
                      >
                        {toggleLabel}
                      </button>
                      <button
                        onClick={() => handleRemoveSlot(slot)}
                        className="jc-btn-lift w-full text-[10px] font-semibold uppercase tracking-wider rounded-lg px-2 py-1.5 border border-transparent transition-colors cursor-pointer text-gray-600 hover:text-red-400 hover:bg-red-400/[0.04]"
                      >
                        <Trash2 className="size-3 inline mr-1" />
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Manual Entry Form ── */}
        <div
          ref={formRef}
          className="bg-[#111111] border border-white/[0.06] rounded-2xl p-6 sm:p-8 mb-10 transition-shadow duration-300"
        >
          <h2 className="text-white font-bold text-lg flex items-center gap-2 mb-6">
            <Plus className="size-4 text-[#D32F2F]" />
            New Reservation (Phone / Walk-in)
          </h2>
          <form onSubmit={addReservation} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-gray-400 text-[11px] font-semibold uppercase tracking-wider mb-1.5">
                  Customer Name
                </label>
                <Input
                  placeholder="e.g. Jane Kim"
                  value={form.customerName}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, customerName: e.target.value }))
                  }
                  className="bg-[#0a0a0a] border-white/[0.08] text-white placeholder:text-gray-600 focus-visible:ring-[#D32F2F] h-11 rounded-lg"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-400 text-[11px] font-semibold uppercase tracking-wider mb-1.5">
                  Phone Number
                </label>
                <Input
                  type="tel"
                  placeholder="(714) 555-0199"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, phone: e.target.value }))
                  }
                  className="bg-[#0a0a0a] border-white/[0.08] text-white placeholder:text-gray-600 focus-visible:ring-[#D32F2F] h-11 rounded-lg"
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {/* Time Slot Dropdown */}
              <div>
                <label className="block text-gray-400 text-[11px] font-semibold uppercase tracking-wider mb-1.5">
                  Time Slot
                </label>
                <select
                  value={form.time}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, time: e.target.value }))
                  }
                  className="w-full h-11 rounded-lg bg-[#0a0a0a] border border-white/[0.08] text-white text-sm px-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D32F2F] [color-scheme:dark] appearance-none cursor-pointer"
                  required
                >
                  <option value="" disabled className="text-gray-600">
                    {slots.length === 0
                      ? "No slots configured"
                      : "Select a time slot"}
                  </option>
                  {slots.map((slot) => (
                    <option
                      key={slot}
                      value={slot}
                      className="text-white bg-[#111111]"
                    >
                      {formatTo12Hour(slot)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-400 text-[11px] font-semibold uppercase tracking-wider mb-1.5">
                  Party Size
                </label>
                <Input
                  type="number"
                  min="1"
                  placeholder="2"
                  value={form.partySize}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, partySize: e.target.value }))
                  }
                  className="bg-[#0a0a0a] border-white/[0.08] text-white placeholder:text-gray-600 focus-visible:ring-[#D32F2F] h-11 rounded-lg"
                  required
                />
              </div>
            </div>

            <div className="flex items-center gap-4 flex-wrap pt-1">
              <button
                type="submit"
                className="jc-btn-lift bg-[#D32F2F] hover:bg-[#C62828] text-white font-semibold text-sm rounded-lg px-6 h-11 cursor-pointer inline-flex items-center gap-2"
              >
                <Plus className="size-4" />
                Add Reservation
              </button>
              <span className="text-gray-600 text-xs">
                Staff bookings bypass the 3-cap limit.
              </span>
            </div>
          </form>
        </div>

        {/* ── Reservation List ── */}
        <div ref={listRef}>
          <h2 className="text-white font-bold text-lg flex items-center gap-2 mb-5">
            <ClipboardList className="size-4 text-[#D32F2F]" />
            All Reservations & Orders
            {reservations.length > 0 && (
              <span className="text-gray-500 text-sm font-normal ml-1">
                ({reservations.length})
              </span>
            )}
          </h2>

          {reservations.length === 0 ? (
            <div className="bg-[#111111] border border-white/[0.05] rounded-2xl p-16 text-center">
              <div className="size-14 rounded-2xl bg-white/[0.03] flex items-center justify-center mx-auto mb-4">
                <ClipboardList className="size-6 text-gray-600" />
              </div>
              <p className="text-gray-500 font-medium">
                No reservations yet.
              </p>
              <p className="text-gray-600 text-sm mt-1">
                Add one using the form above, or wait for online bookings.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {reservations.map((res) => {
                const isNew = pulseRef.current.has(res.id);
                const isRemoving = removingIds.has(res.id);

                let bgColor = "#111111";
                let textMuted = "text-gray-500";
                let headingColor = "text-white";
                let borderClass = "border-white/[0.05]";

                if (res.status === "arrived") {
                  bgColor = "#172033";
                  textMuted = "text-[#93C5FD]/80";
                  headingColor = "text-[#BFDBFE]";
                  borderClass = "border-[#3B82F6]/15";
                } else if (res.status === "finished") {
                  bgColor = "#D1FAE5";
                  textMuted = "text-[#065F46]/60";
                  headingColor = "text-[#065F46]";
                  borderClass = "border-[#22C55E]/20";
                }

                const timeDisplay = formatTo12Hour(res.time);

                return (
                  <div
                    key={res.id}
                    className={`jc-status-card rounded-2xl border p-5 flex flex-col gap-3.5 ${
                      isNew && !isRemoving ? "jc-card-enter jc-pulse-flash" : ""
                    } ${isRemoving ? "jc-card-exit" : ""}`}
                    style={{ backgroundColor: bgColor }}
                  >
                    {/* Top row: badges + name + delete */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0 flex-wrap">
                        {res.type === "order" ? (
                          <span className="shrink-0 inline-flex items-center gap-1 bg-[#F59E0B]/10 text-[#F59E0B] text-[10px] font-bold uppercase tracking-wider rounded-full px-2 py-0.5">
                            <ShoppingBag className="size-3" />
                            Order
                          </span>
                        ) : (
                          <span className="shrink-0 inline-flex items-center gap-1 bg-[#D32F2F]/10 text-[#D32F2F] text-[10px] font-bold uppercase tracking-wider rounded-full px-2 py-0.5">
                            <CalendarDays className="size-3" />
                            Table
                          </span>
                        )}
                        {res.status === "pending" && (
                          <span className="shrink-0 inline-flex items-center gap-1 bg-[#F59E0B]/10 text-[#F59E0B] text-[10px] font-bold uppercase tracking-wider rounded-full px-2 py-0.5">
                            <AlertTriangle className="size-3" />
                            Pending
                          </span>
                        )}
                        {res.status === "arrived" && (
                          <span className="shrink-0 inline-flex items-center gap-1 bg-[#3B82F6]/15 text-[#3B82F6] text-[10px] font-bold uppercase tracking-wider rounded-full px-2 py-0.5">
                            <UserCheck className="size-3" />
                            Arrived
                          </span>
                        )}
                        {res.status === "finished" && (
                          <span className="shrink-0 inline-flex items-center gap-1 bg-[#22C55E]/15 text-[#065F46] text-[10px] font-bold uppercase tracking-wider rounded-full px-2 py-0.5">
                            <CheckCircle2 className="size-3" />
                            Done
                          </span>
                        )}
                        <h3
                          className={`font-bold text-sm sm:text-base truncate ${headingColor}`}
                        >
                          {res.customerName}
                        </h3>
                      </div>
                      <button
                        onClick={() => deleteReservation(res.id)}
                        className={`shrink-0 p-1.5 rounded-lg transition-colors cursor-pointer ${
                          res.status === "finished"
                            ? "text-[#065F46]/50 hover:text-red-600 hover:bg-red-50"
                            : "text-gray-600 hover:text-red-400 hover:bg-white/[0.04]"
                        }`}
                        title="Delete reservation"
                      >
                        <X className="size-4" />
                      </button>
                    </div>

                    {/* Phone */}
                    <div
                      className={`flex items-center gap-1.5 text-xs font-medium ${textMuted}`}
                    >
                      <Phone className="size-3.5 shrink-0" />
                      <span className="truncate">{res.phone}</span>
                    </div>

                    {/* Time & Party Size */}
                    <div
                      className={`flex flex-wrap gap-3 text-xs font-medium ${textMuted}`}
                    >
                      {res.type === "order" ? (
                        <span className="flex items-center gap-1 text-[#F59E0B]">
                          <ShoppingBag className="size-3.5" />
                          <span className="truncate max-w-[180px]">
                            {timeDisplay}
                          </span>
                        </span>
                      ) : (
                        <>
                          <span className="flex items-center gap-1">
                            <Clock className="size-3.5" />
                            {timeDisplay}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="size-3.5" />
                            {res.partySize}{" "}
                            {Number(res.partySize) === 1 ? "guest" : "guests"}
                          </span>
                        </>
                      )}
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-2 mt-auto">
                      {res.status === "pending" && (
                        <button
                          onClick={() => markArrived(res.id)}
                          className="jc-btn-lift flex-1 bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold rounded-lg h-9 text-xs cursor-pointer inline-flex items-center justify-center gap-1"
                        >
                          <UserCheck className="size-3.5" />
                          They Came
                        </button>
                      )}
                      {res.status === "arrived" && (
                        <button
                          onClick={() => markFinished(res.id)}
                          className="jc-btn-lift flex-1 bg-[#22C55E] hover:bg-[#16A34A] text-white font-semibold rounded-lg h-9 text-xs cursor-pointer inline-flex items-center justify-center gap-1"
                        >
                          <CheckCircle2 className="size-3.5" />
                          Finished
                        </button>
                      )}
                      {res.status === "finished" && (
                        <div className="flex-1 bg-[#22C55E]/15 text-[#065F46] font-semibold rounded-lg h-9 text-xs flex items-center justify-center gap-1">
                          <CheckCircle2 className="size-3.5" />
                          Completed
                        </div>
                      )}
                      <button
                        onClick={() => deleteReservation(res.id)}
                        className={`jc-btn-lift font-semibold rounded-lg h-9 text-xs cursor-pointer px-3 border ${
                          res.status === "finished"
                            ? "border-[#065F46]/30 text-[#065F46] hover:bg-[#065F46]/10"
                            : "border-white/[0.06] text-gray-500 hover:text-red-400 hover:border-red-400/20"
                        }`}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}