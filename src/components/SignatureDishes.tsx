import { Card, CardContent } from "@/components/ui/card";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

const dishes = [
  { name: "Stone Bibimbap", price: "$18.99" },
  { name: "Kimchi Jjigae", price: "$16.99" },
  { name: "Curry Katsu", price: "$17.99" },
  { name: "Braised Short Rib", price: "$26.99" },
  { name: "Army Stew", price: "$17.99" },
];

export default function SignatureDishes() {
  const sectionRef = useScrollReveal(0.1);

  return (
    <section ref={sectionRef} className="jc-reveal bg-white py-28 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        <div className="text-center mb-16">
          <span className="text-sm font-semibold tracking-[0.2em] text-[#D32F2F] uppercase">
            Customer Favorites
          </span>
          <h2 className="mt-3 text-4xl sm:text-5xl font-black text-[#111111] tracking-tight">
            SIGNATURE DISHES
          </h2>
        </div>

        <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-5 sm:overflow-visible">
          {dishes.map((dish) => (
            <Card
              key={dish.name}
              className="min-w-[200px] sm:min-w-0 snap-start border-0 shadow-[0_1px_3px_rgba(0,0,0,0.04)] ring-1 ring-black/[0.05] hover:shadow-[0_6px_20px_rgba(0,0,0,0.07)] hover:-translate-y-1 transition-all duration-300 rounded-2xl"
            >
              <CardContent className="flex flex-col items-center justify-center p-8 text-center">
                <div className="size-16 rounded-2xl bg-[#FEF2F2] flex items-center justify-center mb-5">
                  <span className="text-2xl">🍲</span>
                </div>
                <h3 className="font-bold text-[#111111] text-sm tracking-tight">
                  {dish.name}
                </h3>
                <span className="mt-2 text-[#D32F2F] font-bold text-lg">
                  {dish.price}
                </span>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}