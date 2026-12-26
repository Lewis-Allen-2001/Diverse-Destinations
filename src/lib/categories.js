// What people can search for, mapped to Geoapify category names.
// Full list: https://apidocs.geoapify.com/docs/places/#categories
export const CATEGORIES = {
  attractions: {
    label: "Attractions and sights",
    geoapify: "tourism.attraction,tourism.sights,entertainment.zoo,entertainment.aquarium,entertainment.theme_park",
  },
  culture: {
    label: "Museums, galleries and theatres",
    geoapify: "entertainment.museum,entertainment.culture",
  },
  food: {
    label: "Restaurants and cafes",
    geoapify: "catering.restaurant,catering.cafe,catering.pub",
  },
  stay: {
    label: "Hotels and places to stay",
    geoapify: "accommodation",
  },
  nature: {
    label: "Parks and nature",
    geoapify: "leisure.park,national_park",
  },
  shops: {
    label: "Shops",
    geoapify: "commercial",
  },
  toilets: {
    label: "Public toilets",
    geoapify: "amenity.toilet",
  },
};

// Which of these a place is, from its Geoapify categories, or null.
export function kindOfPlace(categories = []) {
  for (const [kind, { geoapify }] of Object.entries(CATEGORIES)) {
    if (geoapify.split(",").some((name) => categories.some((own) => own === name || own.startsWith(`${name}.`)))) {
      return kind;
    }
  }
  return null;
}
