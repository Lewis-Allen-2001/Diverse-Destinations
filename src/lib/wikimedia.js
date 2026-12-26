// Server-side only. Finds photos on Wikimedia Commons, which are free to use as
// long as the photographer and licence are shown.
const ONE_DAY = 60 * 60 * 24;
const TIMEOUT_MS = 3000;
const MAX_TITLES = 50;
// One of Wikimedia's standard sizes. It limits how often others can be used.
const WIDTH = 500;

// Wikimedia asks for a name and a way to get in touch.
const USER_AGENT = "DiverseDestinations/1.0 (https://github.com/Lewis-Allen-2001/Diverse-Destinations)";

// Returns the pages with those titles. There can be any number of titles.
async function query(site, titles, params) {
  const pages = [];
  for (let start = 0; start < titles.length; start += MAX_TITLES) {
    const search = new URLSearchParams({
      action: "query",
      format: "json",
      formatversion: "2",
      titles: titles.slice(start, start + MAX_TITLES).join("|"),
      ...params,
    });
    const response = await fetch(`https://${site}/w/api.php?${search}`, {
      headers: { "User-Agent": USER_AGENT },
      next: { revalidate: ONE_DAY },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`${site} returned ${response.status}`);
    const data = await response.json();
    pages.push(...(data.query?.pages ?? []));
  }
  return pages;
}

const ENTITIES = { "&amp;": "&", "&quot;": '"', "&#039;": "'", "&#39;": "'", "&nbsp;": " ", "&#160;": " " };

// The photographer's name comes as HTML.
function toPlainText(html) {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&(amp|quot|nbsp|#0?39|#160);/g, (entity) => ENTITIES[entity])
    .replace(/\s+/g, " ")
    .trim();
}

// The way Commons writes file names back: spaces, and a capital at the start.
function toTitle(name) {
  const file = name.replace(/^File:/, "").replaceAll("_", " ").trim();
  return `File:${file.charAt(0).toUpperCase()}${file.slice(1)}`;
}

function isWikimediaUrl(value) {
  try {
    const { protocol, hostname } = new URL(value);
    return protocol === "https:" && hostname.endsWith(".wikimedia.org");
  } catch {
    return false;
  }
}

// The link OpenStreetMap has to a place's photo: a Wikidata ID such as Q7729542,
// a Commons file such as File:The Deep.jpg, or null.
export function readWikiLink(tags) {
  if (/^File:.{1,240}$/.test(tags.wikimedia_commons ?? "") && !tags.wikimedia_commons.includes("|")) {
    return tags.wikimedia_commons;
  }
  return /^Q\d{1,12}$/.test(tags.wikidata ?? "") ? tags.wikidata : null;
}

// Takes links from readWikiLink and returns a Map of link to photo. Links
// without a photo are left out.
export async function getWikimediaPhotos(links) {
  const files = new Map(links.filter((link) => link.startsWith("File:")).map((link) => [link, toTitle(link)]));

  const items = [...new Set(links.filter((link) => link.startsWith("Q")))].sort();
  for (const page of await query("www.wikidata.org", items, { prop: "pageimages", piprop: "name", pilicense: "any", pilimit: "50" })) {
    if (page.pageimage) files.set(page.title, toTitle(page.pageimage));
  }

  const photos = new Map();
  const titles = [...new Set(files.values())].sort();
  const pages = await query("commons.wikimedia.org", titles, {
    prop: "imageinfo",
    iiprop: "url|extmetadata",
    iiextmetadatafilter: "Artist|LicenseShortName",
    iiurlwidth: String(WIDTH),
  });
  for (const { title, imageinfo } of pages) {
    const info = imageinfo?.[0];
    const licence = info?.extmetadata?.LicenseShortName?.value;
    // Without a licence we can't credit it properly, so don't use it.
    if (!licence || !isWikimediaUrl(info.thumburl) || !isWikimediaUrl(info.descriptionurl)) continue;
    const author = toPlainText(info.extmetadata.Artist?.value ?? "").slice(0, 80) || "Wikimedia Commons";
    photos.set(title, { src: info.thumburl, credit: { text: `${author}, ${toPlainText(licence)}`, url: info.descriptionurl } });
  }
  return new Map([...files].filter(([, title]) => photos.has(title)).map(([link, title]) => [link, photos.get(title)]));
}
