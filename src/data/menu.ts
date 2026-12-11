export type Category = "Chisa nyama" | "Kota" | "Noodles" | "Plates" | "Sides" | "Drinks";

export type Dish = {
  id: string;
  name: string;
  detail: string;
  price: number;
  category: Category;
  image?: string;
  imageAlt?: string;
};

export const categories: Category[] = ["Chisa nyama", "Kota", "Noodles", "Plates", "Sides", "Drinks"];

export const dishes: Dish[] = [
  {
    id: "quarter",
    name: "Quarter chicken",
    detail: "Flame-grilled, with pap or chips.",
    price: 65,
    category: "Chisa nyama",
    image: "/food/braai.jpg",
    imageAlt: "Flame-grilled chicken and boerewors over coals",
  },
  {
    id: "half",
    name: "Half chicken",
    detail: "Same coals, twice the bird. Choose pap or chips.",
    price: 115,
    category: "Chisa nyama",
  },
  {
    id: "full",
    name: "Full chicken",
    detail: "For the table. Pap, chips, or both.",
    price: 195,
    category: "Chisa nyama",
  },
  {
    id: "wors",
    name: "Boerewors",
    detail: "Charcoal coil with chakalaka on the side.",
    price: 70,
    category: "Chisa nyama",
  },
  {
    id: "chops",
    name: "Pork chops",
    detail: "Two chops, basted, off the grid.",
    price: 85,
    category: "Chisa nyama",
  },
  {
    id: "short-rib",
    name: "Beef short rib",
    detail: "A portion off the coals. Ask for pap.",
    price: 95,
    category: "Chisa nyama",
  },
  {
    id: "mixed",
    name: "Mixed grill for two",
    detail: "Wors, quarter chicken, chops, pap and chakalaka.",
    price: 220,
    category: "Chisa nyama",
  },
  {
    id: "kota-classic",
    name: "Classic kota",
    detail: "Polony, chips, cheese and atchar in a hollowed loaf.",
    price: 35,
    category: "Kota",
    image: "/food/kota.jpg",
    imageAlt: "A kota loaf with chips, russian, cheese, egg and atchar",
  },
  {
    id: "kota-mchana",
    name: "Mchana kota",
    detail: "Vienna, egg, chips, cheese and atchar.",
    price: 48,
    category: "Kota",
  },
  {
    id: "kota-full",
    name: "Full house",
    detail: "Russians, cheese, chips, egg and atchar.",
    price: 62,
    category: "Kota",
  },
  {
    id: "kota-chicken",
    name: "Chicken kota",
    detail: "Grilled quarter, chips and atchar in the loaf.",
    price: 75,
    category: "Kota",
  },
  {
    id: "noodles-veg",
    name: "Street noodles",
    detail: "Egg noodles, cabbage, carrot and the house spice.",
    price: 40,
    category: "Noodles",
  },
  {
    id: "noodles-chicken",
    name: "Chicken noodles",
    detail: "The street plate, with grilled chicken through it.",
    price: 55,
    category: "Noodles",
    image: "/food/noodles.jpg",
    imageAlt: "Steaming egg noodles with chicken, cabbage and carrot",
  },
  {
    id: "noodles-beef",
    name: "Beef noodles",
    detail: "Same wok, strips of beef, still hot.",
    price: 60,
    category: "Noodles",
  },
  {
    id: "noodles-special",
    name: "Mchana special",
    detail: "Chicken, egg, veg and a heavier hand of spice.",
    price: 68,
    category: "Noodles",
  },
  {
    id: "mogodu",
    name: "Pap and mogodu",
    detail: "Slow tripe, stiff pap. A Sunday plate on a weekday.",
    price: 70,
    category: "Plates",
  },
  {
    id: "stew",
    name: "Beef stew and pap",
    detail: "Carrots in the gravy, morogo if the pot has it.",
    price: 65,
    category: "Plates",
    image: "/food/pap.jpg",
    imageAlt: "Pap, beef stew and a charred boerewors on an enamel plate",
  },
  {
    id: "chicken-stew",
    name: "Chicken stew and pap",
    detail: "Home-pot chicken, not the braai bird.",
    price: 60,
    category: "Plates",
  },
  {
    id: "pap-wors",
    name: "Pap, chakalaka and wors",
    detail: "The three things that belong together.",
    price: 75,
    category: "Plates",
  },
  {
    id: "chips",
    name: "Chips",
    detail: "A packet’s worth, salted.",
    price: 22,
    category: "Sides",
  },
  {
    id: "pap",
    name: "Pap",
    detail: "Stiff, on its own.",
    price: 15,
    category: "Sides",
  },
  {
    id: "chakalaka",
    name: "Chakalaka",
    detail: "A spoon, or a tub if you are sharing.",
    price: 18,
    category: "Sides",
  },
  {
    id: "atchar",
    name: "Extra atchar",
    detail: "For the kota that still looks dry.",
    price: 8,
    category: "Sides",
  },
  {
    id: "salad",
    name: "Side salad",
    detail: "Tomato, onion, a little lettuce.",
    price: 20,
    category: "Sides",
  },
  {
    id: "cold-drink",
    name: "Cold drink",
    detail: "300ml. Say the flavour when you arrive, or in the note.",
    price: 18,
    category: "Drinks",
  },
  {
    id: "water",
    name: "Still water",
    detail: "Cold, from the fridge.",
    price: 12,
    category: "Drinks",
  },
  {
    id: "juice",
    name: "Juice",
    detail: "Ask what is cold.",
    price: 20,
    category: "Drinks",
  },
  {
    id: "mageu",
    name: "Mageu",
    detail: "The carton from the fridge, not a cocktail.",
    price: 18,
    category: "Drinks",
  },
];

export const featured = ["kota-classic", "quarter", "noodles-chicken", "stew"]
  .map((id) => dishes.find((dish) => dish.id === id))
  .filter((dish): dish is Dish => Boolean(dish));

export function formatRand(value: number) {
  return `R${value.toLocaleString("en-ZA")}`;
}
