/**
 * Menu transcribed from Mchana's own printed menu boards (kota board, burger
 * board) and platter poster, photographed on its Google Maps listing.
 * Prices as printed; ask the owner to confirm before going live.
 */
export type Category = "Kota" | "Burgers";

export type Dish = {
  id: string;
  name: string;
  detail: string;
  price: number;
  category: Category;
};

export const categories: Category[] = ["Kota", "Burgers"];

export const dishes: Dish[] = [
  {
    id: "kota-all-star",
    name: "Mchana All-Star",
    detail: "Egg, cheese, polony, Vienna and coleslaw.",
    price: 50,
    category: "Kota",
  },
  {
    id: "kota-the-game",
    name: "Mchana The Game",
    detail: "Egg, cheese, polony, Vienna, Russian and coleslaw.",
    price: 50,
    category: "Kota",
  },
  {
    id: "kota-to-maltown",
    name: "Mchana To Maltown",
    detail: "Egg, cheese, polony, Vienna, Russian and bacon.",
    price: 55,
    category: "Kota",
  },
  {
    id: "kota-malume",
    name: "Mchana & Malume",
    detail: "Egg, cheese, polony, Vienna, Russian and a burger patty.",
    price: 65,
    category: "Kota",
  },
  {
    id: "kota-king",
    name: "Mchana King",
    detail: "Egg, cheese, polony, Vienna, Russian, burger patty and hake.",
    price: 90,
    category: "Kota",
  },
  {
    id: "kota-bus",
    name: "Mchana Bus",
    detail: "Double of everything: egg, cheese, polony, Vienna, Russian, burger patty and hake.",
    price: 160,
    category: "Kota",
  },
  {
    id: "burger-ka-malume",
    name: "Mchana Ka Malume",
    detail: "100% beef patty, lettuce, red onion, pickles, cheese and medium chips.",
    price: 55,
    category: "Burgers",
  },
  {
    id: "burger-super-king",
    name: "Mchana Super King",
    detail:
      "Two 100% beef patties, lettuce, red onion, pickles, two cheese slices and medium chips.",
    price: 80,
    category: "Burgers",
  },
];

export type Platter = { id: string; name: string; serves: string; detail: string; price: number };

/** Platter poster: "Platters for all occasions available. Bookings." */
export const platters: Platter[] = [
  {
    id: "platter-meat",
    name: "Mchana Meat Platter",
    serves: "For 10",
    detail:
      "Boerie skewers, cheese grillers, Mchana hot wings or drumsticks, sausage rolls, samoosas, chicken kebabs and ribs.",
    price: 750,
  },
  {
    id: "platter-itsy-bitsy",
    name: "Mchana Meat Itsy Bitsy",
    serves: "For 10",
    detail:
      "The little ones' mix: potato balls, sausage rolletjies, chicken bites, ribbetjies, cheese puffs and more.",
    price: 650,
  },
  {
    id: "platter-wraps",
    name: "Mchana Wraps Platter",
    serves: "For 10",
    detail: "Chicken and beef wraps with sweet chilli and fresh veg.",
    price: 520,
  },
];

export function formatRand(value: number) {
  return `R${value.toLocaleString("en-ZA")}`;
}
