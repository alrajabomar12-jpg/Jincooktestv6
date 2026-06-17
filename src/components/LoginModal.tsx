import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShieldAlert } from "lucide-react";

interface LoginModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onLogin: () => void;
}

export default function LoginModal({
  open,
  onOpenChange,
  onLogin,
}: LoginModalProps) {
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.toLowerCase() === "admin") {
      setError(false);
      setCode("");
      onLogin();
      onOpenChange(false);
    } else {
      setError(true);
    }
  };

  const handleClose = () => {
    setCode("");
    setError(false);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="bg-[#1a1a1a] border-white/10 text-white sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-3 size-12 rounded-full bg-[#FEF2F2] flex items-center justify-center">
            <ShieldAlert className="size-6 text-[#D32F2F]" />
          </div>
          <DialogTitle className="text-center text-xl font-bold text-white">
            Employee Login
          </DialogTitle>
          <DialogDescription className="text-center text-gray-400">
            Enter the admin code to access the manager dashboard.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <Input
              type="password"
              placeholder="Admin code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setError(false);
              }}
              className="bg-[#111111] border-white/20 text-white placeholder:text-gray-500 focus-visible:ring-[#D32F2F] h-11"
              autoFocus
            />
            {error && (
              <p className="mt-2 text-sm text-[#D32F2F] font-medium">
                Incorrect code. Please try again.
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full bg-[#D32F2F] hover:bg-[#B71C1C] text-white font-semibold rounded-md h-11"
          >
            Unlock Dashboard
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
