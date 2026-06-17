import { Badge } from "@/components/ui/badge";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

interface MenuItem {
  name: string;
  price: string;
  desc?: string;
  badges?: string[];
}

interface MenuSection {
  title: string;
  items: MenuItem[];
}

const menuSections: MenuSection[] = [
  {
    title: "Tang & Gourmet Korean Soup",
    items: [
      {
        name: "Beef Short Rib Soup (Gal Bi Tang)",
        price: "$21.95",
        desc: "Beef short rib soup with glass noodles.",
        badges: ["Top Seller"],
      },
      {
        name: "Chicken Soup (Gom Tang)",
        price: "$17.95",
        desc: "Chicken broth, shredded chicken meat. Served with glass noodles and rice.",
        badges: ["New"],
      },
      {
        name: "Spicy Beef Soup (Yuk Gae Jang)",
        price: "$17.95",
        desc: "Spicy beef broth with sliced beef, radish, and mung bean sprouts.",
      },
      {
        name: "Mushroom Tofu Soup",
        price: "$17.95",
        desc: "Soup and mushroom with soft tofu.",
        badges: ["100% Vegan"],
      },
      {
        name: "Beef Soup (Gom Tang)",
        price: "$17.95",
        desc: "Beef meat broth served with sliced beef, glass noodles, and rice.",
      },
      {
        name: "Jin Cook Kal Guk Soo",
        price: "$17.95",
        desc: "Seafood based soup, brisket, pork dumpling, fried onion flakes.",
        badges: ["Top Seller"],
      },
      {
        name: "Spicy Tofu Soup (Soon Dubu)",
        price: "$17.95",
        desc: "Spicy beef soup with soft tofu. Choice of beef or seafood. Egg available upon request.",
        badges: ["Top Seller"],
      },
      {
        name: "Kimchi Jjigae",
        price: "$17.95",
        desc: "Spicy kimchi soup with tofu. *Only Pork.*",
      },
      {
        name: "Boo Dae Jji Gae (Military Soup)",
        price: "$18.95",
        desc: "Instant ramen noodle, spam, ham, rice cake, vege, and American cheese in spicy soup.",
        badges: ["Top Seller"],
      },
    ],
  },
  {
    title: "Jincook Special",
    items: [
      {
        name: "Garlic SuYuk",
        price: "$38.95",
        desc: "Sous vide pork belly, scallion tang broth with homemade ground garlic sauce.",
        badges: ["Top Seller"],
      },
      {
        name: "Chicken Vegetable Bibim Noodle",
        price: "$18.95",
        desc: "Cold noodle mixed in spicy sauce, and chicken meat & assorted vegetables.",
        badges: ["New", "Cold"],
      },
      {
        name: "Chicken Noodle Soup (Kal Guk Soo)",
        price: "$17.95",
        desc: "Chicken broth, shredded chicken meat, seaweed flakes.",
        badges: ["New"],
      },
      {
        name: "Chogye Cold Noodle",
        price: "$18.95",
        desc: "Noodle in chilled chicken broth with shredded chicken, onion, cucumber, egg.",
        badges: ["Top Seller", "Cold"],
      },
      {
        name: "B.B.Q Beef Rib (LA-Galbi)",
        price: "$32.95",
        desc: "Marinated BBQ beef rib.",
      },
      {
        name: "Brisket Tteokbokki",
        price: "$26.95",
        desc: "Sliced marbled brisket, rice cake, fish cake, cabbage, green onion, cooked in spicy red pepper paste. (Add cheese $3, add ramen noodle $2, cream for rose $2)",
        badges: ["Top Seller"],
      },
      {
        name: "Tteokbokki",
        price: "$16.95",
        desc: "Cylindrical rice cakes and fish cakes cooked in spicy red pepper paste. (Add cheese $3, add ramen noodle $2, cream for rose $2)",
      },
      {
        name: "Kimbap Jeon",
        price: "$12.99",
        desc: "Egg coated pan-fried kimbap (creamy tuna roll).",
        badges: ["New"],
      },
      {
        name: "Garlic Soy Chicken",
        price: "$23.95",
        desc: "Marinated chicken.",
        badges: ["Top Seller"],
      },
      {
        name: "Seafood Pancake",
        price: "$28.95",
        desc: "Korean style pancake with seafood and green onion.",
      },
      {
        name: "Bulgogi Pancake",
        price: "$28.95",
        desc: "Korean style pancake with bulgogi and green onion.",
      },
      {
        name: "Marinated Dumpling (6pcs)",
        price: "$10.95",
        desc: "Fried dumpling tossed with sweet soy sauce.",
      },
      {
        name: "Steamed Dumpling (7pcs)",
        price: "$10.95",
        desc: "Steamed juicy pork dumpling.",
      },
      {
        name: "Chicken Gangjung",
        price: "$12.95",
        desc: "Traditional Korean style fried chicken.",
      },
      {
        name: "Sweet & Spicy Gangjung",
        price: "$13.95",
        desc: "Traditional Korean style fried chicken.",
        badges: ["New"],
      },
      {
        name: "Mushroom Japchae",
        price: "$15.45",
        desc: "Sauteed glass noodle with assorted mushroom finished with truffle oil.",
        badges: ["100% Vegan"],
      },
      {
        name: "Hotteok (1pc)",
        price: "$3.95",
        desc: "Brown sugar filling, black sugar syrup, crushed nuts.",
        badges: ["New"],
      },
    ],
  },
  {
    title: "Hot Stone Dishes",
    items: [
      {
        name: "Braised Beef Short Rib (For 2 People)",
        price: "$58.95",
        desc: "Braised beef short rib, vegetables, and rice cake in soy based sauce. Served with rice. (Add cheese $3 for extra flavor)",
        badges: ["Top Seller"],
      },
      {
        name: "Spicy Braised Beef Short Rib (For 2 People)",
        price: "$58.95",
        desc: "Braised beef short rib, vegetables, and rice cake in spicy sauce. Served with rice. (Add cheese $3 for extra flavor)",
      },
      {
        name: "Jincook Beef Hot Stone",
        price: "$23.95",
        desc: "Brisket, red onion, bean sprout, corn, green onion, pepper, house soy sauce on hot stone pot. (Add kimchi $2, add fried egg $2, add cheese $3)",
      },
      {
        name: "Mushroom Curry Hot Stone",
        price: "$22.95",
        desc: "Mushroom served with rice and curry on hot stone. (Add fried egg $2)",
        badges: ["100% Vegan"],
      },
      {
        name: "Bulgogi Hot Stone",
        price: "$26.95",
        desc: "Rice, bulgogi, bulgogi sauce on hot stone pot. (Add fried egg $2, add cheese $3)",
        badges: ["100% Vegan Option Available"],
      },
      {
        name: "Bibimbap Hot Stone",
        price: "$21.95",
        desc: "Rice, assort vege, kimchi, and Go Chu Jang sauce on the side. (Add bulgogi $4, add fried egg $2)",
      },
      {
        name: "Spicy Pork Hot Stone",
        price: "$25.95",
        desc: "Rice, Go Chu Jang marinated pork with rice on hot stone pot. (Add kimchi $2, add fried egg $2, add cheese $3)",
        badges: ["Top Seller"],
      },
    ],
  },
  {
    title: "Craft Your Katsu Combo",
    items: [
      {
        name: "Katsu Combo",
        price: "$19.95",
        desc: "Pick any two items for a full meal. Served with rice & small salad. Options: Pork Katsu, Chicken Katsu, Fish Katsu.",
      },
      {
        name: "Curry Katsu (Pork/Chicken/Fish)",
        price: "$23.95",
        badges: ["Top Seller"],
      },
      {
        name: "Jalapeno Cheese Curry Katsu",
        price: "$25.95",
        badges: ["Top Seller"],
      },
      {
        name: "Sweet Potato Cheese Curry Katsu",
        price: "$25.95",
        badges: ["Top Seller"],
      },
      {
        name: "Cheese Curry Katsu",
        price: "$25.95",
      },
    ],
  },
  {
    title: "Drinks Menu",
    items: [
      {
        name: "Canned Soda",
        price: "$2.50",
        desc: "Coke, Sprite, Diet Coke",
      },
      {
        name: "Kooksoondang Makgeolli",
        price: "$11.95",
        desc: "Original, Strawberry, Peach, Banana, White Grape",
      },
      {
        name: "Charm Soju",
        price: "$13.95",
        desc: "Original / Fresh / Jinro",
      },
      {
        name: "Flavor Soju",
        price: "$14.95",
        desc: "Strawberry, Green Grape, Plum, Grapefruit, Peach",
      },
      {
        name: "Beer",
        price: "$9.00",
        desc: "Terra",
      },
    ],
  },
];

function badgeVariant(label: string) {
  if (label === "Top Seller") return "destructive" as const;
  if (label === "New") return "default" as const;
  if (label === "100% Vegan" || label === "100% Vegan Option Available")
    return "secondary" as const;
  if (label === "Cold") return "outline" as const;
  return "outline" as const;
}

export default function FullMenu() {
  const sectionRef = useScrollReveal(0.05);

  return (
    <section
      id="menu"
      ref={sectionRef}
      className="jc-reveal bg-[#FAFAFA] py-28 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        <div className="text-center mb-20">
          <span className="text-sm font-semibold tracking-[0.2em] text-[#D32F2F] uppercase">
            Full Menu
          </span>
          <h2 className="mt-3 text-4xl sm:text-5xl font-black text-[#111111] tracking-tight">
            OUR MENU
          </h2>
          <div className="mx-auto mt-5 h-0.5 w-14 bg-[#D32F2F]/60 rounded-full" />
        </div>

        <div className="space-y-24">
          {menuSections.map((section) => (
            <div key={section.title}>
              <h3 className="text-2xl font-bold text-[#111111] mb-2 tracking-tight">
                {section.title}
              </h3>
              <div className="h-px bg-gray-200/70 mb-10" />
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-7">
                {section.items.map((item) => (
                  <div
                    key={item.name}
                    className="group flex justify-between items-start gap-4"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-[#111111] text-sm leading-snug">
                          {item.name}
                        </h4>
                        {item.badges?.map((b) => (
                          <Badge
                            key={b}
                            variant={badgeVariant(b)}
                            className="text-[10px] px-1.5 py-0 font-semibold tracking-wide shrink-0"
                          >
                            {b}
                          </Badge>
                        ))}
                      </div>
                      {item.desc && (
                        <p className="mt-1 text-xs text-gray-400 leading-relaxed">
                          {item.desc}
                        </p>
                      )}
                    </div>
                    <span className="text-sm font-bold text-[#D32F2F] whitespace-nowrap pt-0.5">
                      {item.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}