// For example "December 2026".
export function monthAndYear(date) {
  return new Date(date).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

export function mapUrl({ lat, lon }) {
  return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=18/${lat}/${lon}`;
}
