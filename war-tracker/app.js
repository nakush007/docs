const conflicts = [
  { name: "Israel-Iran", city: "Tehran", level: "critical", coords: [35.6892, 51.389] },
  { name: "Gaza", city: "Gaza City", level: "critical", coords: [31.5017, 34.4668] },
  { name: "Ukraine-Russia", city: "Kyiv", level: "medium", coords: [50.4501, 30.5234] },
  { name: "Sudan Crisis", city: "Khartoum", level: "medium", coords: [15.5007, 32.5599] },
  { name: "Syria", city: "Aleppo", level: "low", coords: [36.2021, 37.1343] }
];

const links = [
  [ [31.5017, 34.4668], [35.6892, 51.389], "critical" ],
  [ [32.0853, 34.7818], [35.6892, 51.389], "critical" ],
  [ [50.4501, 30.5234], [55.7558, 37.6176], "medium" ],
  [ [15.5007, 32.5599], [9.03, 38.74], "low" ]
];

const news = [
  {
    title: "Regional tensions rise after new cross-border strikes",
    source: "Indian Express",
    url: "https://indianexpress.com",
    image: "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?q=80&w=1200&auto=format&fit=crop"
  },
  {
    title: "Latest conflict tracker update and civilian impact",
    source: "Council on Foreign Relations",
    url: "https://www.cfr.org/global-conflict-tracker",
    image: "https://images.unsplash.com/photo-1521295121783-8a321d551ad2?q=80&w=1200&auto=format&fit=crop"
  },
  {
    title: "Energy and shipping disruptions in conflict zones",
    source: "Reuters",
    url: "https://www.reuters.com/world/",
    image: "https://images.unsplash.com/photo-1446776877081-d282a0f896e2?q=80&w=1200&auto=format&fit=crop"
  },
  {
    title: "Defense posture changes across major alliances",
    source: "BBC",
    url: "https://www.bbc.com/news/world",
    image: "https://images.unsplash.com/photo-1470790376778-a9fbc86d70e2?q=80&w=1200&auto=format&fit=crop"
  }
];

const militaryAssets = {
  "United States": { personnel: 1395000, tanks: 4640, aircraft: 13209, naval: 484 },
  "China": { personnel: 2035000, tanks: 5000, aircraft: 3285, naval: 730 },
  "India": { personnel: 1455000, tanks: 4614, aircraft: 2296, naval: 295 },
  "Russia": { personnel: 1320000, tanks: 5750, aircraft: 4173, naval: 605 },
  "Israel": { personnel: 170000, tanks: 1370, aircraft: 612, naval: 67 },
  "Iran": { personnel: 610000, tanks: 1996, aircraft: 551, naval: 398 }
};

const levelColors = { critical: "#ff4a4a", medium: "#ffb347", low: "#42d392" };

const map = L.map("map", { zoomControl: true }).setView([26, 24], 3);
L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
  attribution: "Tiles © Esri"
}).addTo(map);

function drawMapData() {
  conflicts.forEach(c => {
    const marker = L.circleMarker(c.coords, {
      radius: c.level === "critical" ? 10 : 7,
      color: levelColors[c.level],
      fillColor: levelColors[c.level],
      fillOpacity: .6
    }).addTo(map);
    marker.bindPopup(`<b>${c.name}</b><br>${c.city}<br>Impact: ${c.level}`);
  });

  links.forEach(([a, b, level]) => {
    L.polyline([a, b], {
      color: levelColors[level],
      weight: 2.5,
      opacity: .8,
      dashArray: "8, 8",
      className: "attack-line"
    }).addTo(map);
  });
}
drawMapData();

const newsGrid = document.getElementById("newsGrid");
function renderNews() {
  newsGrid.innerHTML = "";
  news.forEach(item => {
    const card = document.createElement("a");
    card.className = "news-card";
    card.href = item.url;
    card.target = "_blank";
    card.rel = "noreferrer";
    card.innerHTML = `<img src="${item.image}" alt="${item.title}"/><div class="content"><strong>${item.title}</strong><div class="small">Source: ${item.source}</div></div>`;
    newsGrid.appendChild(card);
  });
}
renderNews();

document.getElementById("themeToggle").addEventListener("click", (e) => {
  document.body.classList.toggle("light");
  e.target.textContent = document.body.classList.contains("light") ? "☀️ Light" : "🌙 Dark";
});

document.getElementById("notifyBtn").addEventListener("click", async () => {
  if (!("Notification" in window)) return alert("Notifications unsupported");
  const permission = await Notification.requestPermission();
  if (permission === "granted") new Notification("Global War Pulse alerts enabled");
});

document.getElementById("signinForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("email").value;
  localStorage.setItem("gwp_user", email);
  document.getElementById("signinStatus").textContent = `Signed in as ${email}`;
});

const suggestionData = conflicts.map(c => `${c.name} - ${c.city}`).concat(Object.keys(militaryAssets));
const searchInput = document.getElementById("searchInput");
const suggestionList = document.getElementById("suggestions");
searchInput.addEventListener("input", () => {
  const q = searchInput.value.trim().toLowerCase();
  suggestionList.innerHTML = "";
  if (!q) return;
  suggestionData.filter(v => v.toLowerCase().includes(q)).slice(0, 6).forEach(v => {
    const li = document.createElement("li");
    li.textContent = v;
    li.onclick = () => searchInput.value = v;
    suggestionList.appendChild(li);
  });
});

const aSel = document.getElementById("countryA");
const bSel = document.getElementById("countryB");
const tbody = document.querySelector("#assetTable tbody");
Object.keys(militaryAssets).forEach(country => {
  aSel.add(new Option(country, country));
  bSel.add(new Option(country, country));
  const d = militaryAssets[country];
  tbody.innerHTML += `<tr><td>${country}</td><td>${d.personnel.toLocaleString()}</td><td>${d.tanks.toLocaleString()}</td><td>${d.aircraft.toLocaleString()}</td><td>${d.naval.toLocaleString()}</td></tr>`;
});
bSel.selectedIndex = 1;

let comparisonChart;
function compareCountries() {
  const A = militaryAssets[aSel.value];
  const B = militaryAssets[bSel.value];
  const labels = ["Personnel", "Tanks", "Aircraft", "Naval"];
  const ad = [A.personnel, A.tanks, A.aircraft, A.naval];
  const bd = [B.personnel, B.tanks, B.aircraft, B.naval];

  if (comparisonChart) comparisonChart.destroy();
  comparisonChart = new Chart(document.getElementById("comparisonChart"), {
    type: "bar",
    data: {
      labels,
      datasets: [
        { label: aSel.value, data: ad, backgroundColor: "rgba(94,161,255,.8)" },
        { label: bSel.value, data: bd, backgroundColor: "rgba(255,103,132,.8)" }
      ]
    },
    options: { responsive: true, plugins: { legend: { labels: { color: getComputedStyle(document.body).getPropertyValue("--text") } } }, scales: { x: { ticks: { color: getComputedStyle(document.body).getPropertyValue("--text") } }, y: { ticks: { color: getComputedStyle(document.body).getPropertyValue("--text") } } } }
  });
}
compareCountries();
document.getElementById("compareBtn").addEventListener("click", compareCountries);

setInterval(() => {
  document.getElementById("refreshMeta").textContent = `Last refreshed: ${new Date().toLocaleTimeString()} (every 60s)`;
  renderNews();
}, 60000);
