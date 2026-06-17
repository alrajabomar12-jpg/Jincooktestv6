import { Soup, Leaf, Users, Clock } from "lucide-react";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

const highlights = [
  {
    icon: Soup,
    title: "AUTHENTIC RECIPES",
    desc: "Traditional flavors passed down and perfected.",
  },
  {
    icon: Leaf,
    title: "QUALITY INGREDIENTS",
    desc: "Fresh, premium ingredients in every meal.",
  },
  {
    icon: Users,
    title: "WARM ATMOSPHERE",
    desc: "A welcoming space to enjoy good food and good company.",
  },
  {
    icon: Clock,
    title: "OPEN LATE",
    desc: "Late night cravings? We've got you covered.",
  },
];

export default function About() {
  const sectionRef = useScrollReveal(0.1);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="jc-reveal bg-[#FAFAFA] py-28 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        <div className="grid lg:grid-cols-2 gap-20 items-center">
          <div>
            <span className="text-sm font-semibold tracking-[0.2em] text-[#D32F2F] uppercase">
              Welcome to Jincook
            </span>
            <h2 className="mt-4 text-4xl sm:text-5xl font-black text-[#111111] leading-[1.08] tracking-tight">
              KOREAN COMFORT.
              <br />
              MADE FRESH DAILY.
            </h2>
            <p className="mt-6 text-lg text-gray-500 leading-relaxed max-w-md">
              From hearty soups to sizzling hot stone bowls, we bring you the
              rich, authentic flavors of Korea in every dish.
            </p>
            <a href="#menu">
              <button className="jc-btn-lift mt-10 inline-flex items-center gap-2 border border-[#111111]/20 text-[#111111] hover:bg-[#111111] hover:text-white font-semibold text-sm tracking-wide rounded-lg px-8 py-4 transition-colors cursor-pointer">
                EXPLORE OUR MENU
              </button>
            </a>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            {highlights.map((item) => (
              <div
                key={item.title}
                className="group flex flex-col items-start gap-4 p-7 bg-white rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.04] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:ring-[#D32F2F]/10 transition-all duration-300"
              >
                <div className="flex items-center justify-center size-11 rounded-xl bg-[#FEF2F2]">
                  <item.icon className="size-5 text-[#D32F2F]" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#111111] tracking-wider">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-gray-500 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}