import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Phone } from "lucide-react";

export default function Order() {
  return (
    <div className="min-h-screen bg-[#111111] flex flex-col items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="space-y-3">
          <div className="mx-auto size-20 rounded-full bg-[#FEF2F2] flex items-center justify-center">
            <Phone className="size-10 text-[#D32F2F]" />
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Ready to Order?
          </h1>
          <p className="text-gray-400 text-lg leading-relaxed">
            To place your order, please call the restaurant directly at:
          </p>
        </div>

        <a
          href="tel:+17144852029"
          className="block text-4xl sm:text-5xl font-black text-[#D32F2F] hover:text-[#E53935] transition-colors tracking-tight"
        >
          (714) 485-2029
        </a>

        <p className="text-gray-500 text-sm">
          Our team is ready to take your order over the phone. We don't offer
          online ordering at this time.
        </p>

        <Link to="/">
          <Button
            variant="outline"
            className="border-white/20 text-white hover:bg-white/10 font-semibold rounded-md px-6 py-5 h-auto mt-4"
          >
            <ArrowLeft className="size-4 mr-2" />
            Back to Home
          </Button>
        </Link>
      </div>
    </div>
  );
}