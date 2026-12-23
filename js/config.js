/* config.js — THE ONLY PLACE to change bakery details later.
   Change BAKERY.name, WHATSAPP, and the ITEMS prices here. */
const CONFIG = {
  name: "Crumb & Chai Bakery",
  whatsapp: "923000000000",          // digits only, no +, no spaces (placeholder)
  freeDeliveryAbove: 1500,
  deliveryFee: 150,
  items: [
    { id: "butter-croissant", name: "Butter Croissant", price: 320, desc: "27 hand-folded layers of French butter. Shatteringly crisp outside, soft honeycomb inside.", hue: 36 },
    { id: "almond-croissant", name: "Almond Croissant", price: 420, desc: "Filled with frangipane, topped with toasted almonds and a snow of icing sugar.", hue: 28 },
    { id: "choc-croissant", name: "Chocolate Croissant", price: 450, desc: "Two batons of dark Belgian chocolate rolled into the same laminated dough.", hue: 22 },
    { id: "chicken-patty", name: "Chicken Patties", price: 180, desc: "Flaky patty shells with spiced shredded chicken — the Karachi tea-time classic.", hue: 44 },
    { id: "cinnamon-roll", name: "Cinnamon Roll", price: 350, desc: "Slow-fermented roll, cinnamon butter swirl, cream cheese glaze while warm.", hue: 32 },
    { id: "banana-bread", name: "Banana Bread", price: 380, desc: "Overripe bananas, walnuts and brown butter. Dense, moist, honest.", hue: 40 }
  ]
};