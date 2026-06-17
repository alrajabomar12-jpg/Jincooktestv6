import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CalendarDays, CheckCircle2 } from "lucide-react";
import {
  getAllActiveSlots,
  getActiveCountForSlot,
  isSlotPubliclyAvailable,
  isSlotManuallyClosed,
  tryAddReservation,
  formatTo12Hour,
} from "@/lib/reservations";

interface BookTableModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function BookTableModal({
  open,
  onOpenChange,
}: BookTableModalProps) {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    time: "",
    partySize: "",
  });
  const [error, setError] = useState("");

  // Build the slot list fresh every time the modal opens
  const availableSlots = useMemo(() => {
    const slots = getAllActiveSlots();
    return slots.map((slot) => {
      const count = getActiveCountForSlot(slot);
      const available = isSlotPubliclyAvailable(slot);
      const manuallyClosed = isSlotManuallyClosed(slot);
      const display = formatTo12Hour(slot);
      let label = `${display} — ${count}/3 booked`;
      if (manuallyClosed) label = `${display} — Closed by staff`;
      else if (!available) label = `${display} — Fully booked`;
      return { slot, count, available, manuallyClosed, label };
    });
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (
      !form.customerName.trim() ||
      !form.phone.trim() ||
      !form.time ||
      !form.partySize
    )
      return;

    // Double-check availability
    const slotData = availableSlots.find((s) => s.slot === form.time);
    if (!slotData || !slotData.available) {
      setError(
        slotData?.manuallyClosed
          ? "Sorry, this time slot has been closed by our staff."
          : "Sorry, this time slot just filled up. Please pick another."
      );
      return;
    }

    const result = tryAddReservation({
      customerName: form.customerName.trim(),
      phone: form.phone.trim(),
      time: form.time,
      partySize: form.partySize,
      type: "reservation",
    });

    if (!result.success) {
      setError(result.error || "Could not complete reservation.");
      return;
    }

    setSubmitted(true);
    setForm({ customerName: "", phone: "", time: "", partySize: "" });
    setError("");
  };

  const handleClose = () => {
    setSubmitted(false);
    setForm({ customerName: "", phone: "", time: "", partySize: "" });
    setError("");
    onOpenChange(false);
  };

  const openSlots = availableSlots.filter((s) => s.available).length;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-[#1a1a1a] border-white/10 text-white sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="mx-auto mb-3 size-12 rounded-full bg-[#FEF2F2] flex items-center justify-center">
            <CalendarDays className="size-6 text-[#D32F2F]" />
          </div>
          <DialogTitle className="text-center text-xl font-bold text-white">
            Book a Table
          </DialogTitle>
          <DialogDescription className="text-center text-gray-400">
            Reserve your spot. Pick from available 30-minute time slots below.
          </DialogDescription>
        </DialogHeader>

        {submitted ? (
          <div className="mt-4 text-center space-y-4">
            <div className="mx-auto size-16 rounded-full bg-[#D1FAE5] flex items-center justify-center">
              <CheckCircle2 className="size-8 text-[#059669]" />
            </div>
            <div>
              <p className="text-white font-bold text-lg">
                Reservation Confirmed!
              </p>
              <p className="text-gray-400 text-sm mt-1">
                We've saved your booking. See you soon!
              </p>
            </div>
            <Button
              onClick={handleClose}
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10 font-medium rounded-md"
            >
              Close
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <label className="block text-gray-400 text-xs font-medium uppercase tracking-wider mb-1.5">
                Your Name
              </label>
              <Input
                placeholder="e.g. Jane Kim"
                value={form.customerName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, customerName: e.target.value }))
                }
                className="bg-[#111111] border-white/20 text-white placeholder:text-gray-600 focus-visible:ring-[#D32F2F] h-10"
                required
              />
            </div>

            <div>
              <label className="block text-gray-400 text-xs font-medium uppercase tracking-wider mb-1.5">
                Phone Number
              </label>
              <Input
                type="tel"
                placeholder="(714) 555-0199"
                value={form.phone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, phone: e.target.value }))
                }
                className="bg-[#111111] border-white/20 text-white placeholder:text-gray-600 focus-visible:ring-[#D32F2F] h-10"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-400 text-xs font-medium uppercase tracking-wider mb-1.5">
                  Time Slot
                </label>
                <select
                  value={form.time}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, time: e.target.value }));
                    setError("");
                  }}
                  className="w-full h-10 rounded-md bg-[#111111] border border-white/20 text-white text-sm px-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D32F2F] [color-scheme:dark]"
                  required
                >
                  <option value="" disabled className="text-gray-600">
                    {openSlots === 0
                      ? "No slots available"
                      : `Select a slot (${openSlots} available)`}
                  </option>
                  {availableSlots.map(({ slot, available, label }) => (
                    <option
                      key={slot}
                      value={slot}
                      disabled={!available}
                      className={available ? "text-white" : "text-gray-600"}
                    >
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-gray-400 text-xs font-medium uppercase tracking-wider mb-1.5">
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
                  className="bg-[#111111] border-white/20 text-white placeholder:text-gray-600 focus-visible:ring-[#D32F2F] h-10"
                  required
                />
              </div>
            </div>

            {error && (
              <p className="text-sm text-[#EF4444] font-medium text-center bg-[#EF4444]/10 rounded-md px-3 py-2">
                {error}
              </p>
            )}

            <Button
              type="submit"
              className="w-full bg-[#D32F2F] hover:bg-[#B71C1C] text-white font-semibold rounded-md h-11"
            >
              Confirm Reservation
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
