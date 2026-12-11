import { supabase } from "./supabaseClient.js";

document.addEventListener("DOMContentLoaded", initMobilePageSelector);

async function initMobilePageSelector() {
  const wrapper = document.querySelector(".mobile-page-selector");
  const label = document.getElementById("mobile-page-selector-label");
  const select = document.getElementById("mobile-page-select");

  if (!wrapper || !label || !select) return;

  const path = window.location.pathname;
  const params = new URLSearchParams(window.location.search);

  if (path === "/country.html" || /^\/country\/[a-z0-9-]+\.html$/.test(path)) {
    await setupCountrySelector(label, select, params);
  }

  //if (path.includes("edition.html")) {
  //  await setupEditionSelector(label, select, params);
  //}
  if (
    path.includes("edition.html") ||
    ///^\/edition\/\d{4}\.html$/.test(path)
    /^\/edition\/\d{4}(?:-test)?\.html$/.test(path)
  ) {
    await setupEditionSelector(label, select, params);
  }
}

// Country destinations derived from the approved sitemap snapshot.
const COUNTRY_NAMES = Object.freeze({
  "albania": "Albania",
  "andorra": "Andorra",
  "armenia": "Armenia",
  "australia": "Australia",
  "austria": "Austria",
  "azerbaijan": "Azerbaijan",
  "belarus": "Belarus",
  "belgium": "Belgium",
  "bosnia-hercegovina": "Bosnia & Hercegovina",
  "bulgaria": "Bulgaria",
  "croatia": "Croatia",
  "cyprus": "Cyprus",
  "czechia": "Czechia",
  "denmark": "Denmark",
  "estonia": "Estonia",
  "finland": "Finland",
  "france": "France",
  "georgia": "Georgia",
  "germany": "Germany",
  "greece": "Greece",
  "hungary": "Hungary",
  "iceland": "Iceland",
  "ireland": "Ireland",
  "israel": "Israel",
  "italy": "Italy",
  "latvia": "Latvia",
  "lithuania": "Lithuania",
  "luxembourg": "Luxembourg",
  "malta": "Malta",
  "moldova": "Moldova",
  "monaco": "Monaco",
  "montenegro": "Montenegro",
  "morocco": "Morocco",
  "netherlands": "Netherlands",
  "north-macedonia": "North Macedonia",
  "norway": "Norway",
  "poland": "Poland",
  "portugal": "Portugal",
  "romania": "Romania",
  "russia": "Russia",
  "san-marino": "San Marino",
  "serbia": "Serbia",
  "serbia-montenegro": "Serbia & Montenegro",
  "slovakia": "Slovakia",
  "slovenia": "Slovenia",
  "spain": "Spain",
  "sweden": "Sweden",
  "switzerland": "Switzerland",
  "turkey": "Turkey",
  "ukraine": "Ukraine",
  "united-kingdom": "United Kingdom",
  "yugoslavia": "Yugoslavia"
});

async function setupCountrySelector(label, select, params) {
  label.textContent = "Select country";
  const pathMatch = window.location.pathname.match(/^\/country\/([a-z0-9-]+)\.html$/);
  const legacyName = (params.get("country") || "").trim().toLowerCase();
  const current = pathMatch?.[1] || Object.keys(COUNTRY_NAMES).find(
    slug => COUNTRY_NAMES[slug].toLowerCase() === legacyName
  ) || "";
  select.innerHTML = '<option value="" disabled>Select country</option>' +
    Object.entries(COUNTRY_NAMES).map(([slug, name]) =>
      `<option value="${slug}">${escapeHtml(name)}</option>`
    ).join("");
  select.value = Object.hasOwn(COUNTRY_NAMES, current) ? current : "";
  if (select.value) select.remove(0);
  select.addEventListener("change", () => {
    if (Object.hasOwn(COUNTRY_NAMES, select.value)) {
      window.location.href = `/country/${select.value}.html`;
    }
  });
}

async function setupEditionSelector(label, select, params) {
  label.textContent = "Select edition";

  //const currentEdition = params.get("edition") || "";
  const pathMatch = window.location.pathname.match(
    ///^\/edition\/(\d{4})\.html$/
    /^\/edition\/(\d{4})(?:-test)?\.html$/
  );
  
  const currentEdition =
    pathMatch?.[1] || params.get("edition") || "";

  const { data, error } = await supabase
    .from("douzepoints")
    .select("Year")
    .order("Year", { ascending: false });

  if (error || !data) {
    console.error("Could not load editions:", error);
    return;
  }

  const years = [...new Set(data.map(row => row.Year).filter(Boolean))]
    .sort((a, b) => b - a);

  select.innerHTML = years.map(year => {
    const selected = String(year) === String(currentEdition) ? "selected" : "";
    return `<option value="${year}" ${selected}>Eurovision ${year}</option>`;
  }).join("");

  select.addEventListener("change", () => {
    //window.location.href = `edition.html?edition=${select.value}`;
    window.location.href = `/edition/${select.value}.html`;
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
