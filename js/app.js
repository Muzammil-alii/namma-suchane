const db = supabase.createClient(CONFIG.url, CONFIG.key);
const $ = id => document.getElementById(id);
const CORPS = { Central: 63, North: 72, South: 72, West: 112, East: 50 };
const STATUS = ["Received", "Under review", "In progress", "Done"];
let map, marker, point = null, districts = [], otpSent = false;

const say = text => $("msg").textContent = text;
const safe = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const option = (value, label) => `<option value="${value}">${label}</option>`;

function translate() {
  const lang = $("lang").value;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
  document.querySelectorAll("[data-t]").forEach(e => e.textContent = t(e.dataset.t));
  document.querySelectorAll("[data-p]").forEach(e => e.placeholder = t(e.dataset.p));
  if (otpSent) $("loginBtn").textContent = t("verify");
  const chosen = $("district").value;
  $("district").innerHTML = option("", t("district")) + districts.map(d => option(d.name, lang === "kn" ? d.name_kn : d.name)).join("");
  $("district").value = chosen;
  if ($("category").options[0]) $("category").options[0].text = t("category");
}

function setPoint(lat, lng) {
  point = { lat, lng };
  marker ? marker.setLatLng(point) : marker = L.marker(point).addTo(map);
}

async function show() {
  const { data: { session } } = await db.auth.getSession();
  $("login").hidden = !!session;
  $("report").hidden = $("logout").hidden = !session;
  $("list").innerHTML = "";
  if (!session) return;
  const [d, c, me, rows] = await Promise.all([
    db.from("districts").select().order("name"),
    db.from("categories").select(),
    db.from("profiles").select("role").eq("user_id", session.user.id).single(),
    db.from("suggestions").select("*, admin_responses(response)").order("created_at", { ascending: false })
  ]);
  districts = d.data || [];
  $("category").innerHTML = option("", t("category")) + (c.data || []).map(x => option(x.category_id, x.category_name)).join("");
  translate();
  if (!map) {
    map = L.map("map").setView([15.3, 75.7], 6);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(map);
    map.on("click", e => setPoint(e.latlng.lat, e.latlng.lng));
  }
  const admin = me.data?.role === "admin";
  (rows.data || []).forEach(r => {
    const card = document.createElement("article");
    card.innerHTML = `<b>${safe(r.title)}</b> (${r.status})<p>${safe(r.description)}</p>
      <small>${safe(r.address)}, ${safe(r.town)}, Ward ${r.ward}, ${r.district} ${r.pincode}</small>` +
      r.admin_responses.map(a => `<p>↳ ${safe(a.response)}</p>`).join("");
    if (r.latitude) card.innerHTML += `<p><a target="_blank" href="https://www.google.com/maps?q=${r.latitude},${r.longitude}">Map</a></p>`;
    if (admin) {
      const status = document.createElement("select");
      status.innerHTML = STATUS.map(s => option(s, s)).join("");
      status.value = r.status;
      status.onchange = () => db.from("suggestions").update({ status: status.value }).eq("suggestion_id", r.suggestion_id).then(show);
      const reply = document.createElement("input");
      reply.placeholder = "Reply + Enter";
      reply.onkeydown = e => {
        if (e.key === "Enter" && reply.value) db.from("admin_responses").insert({ suggestion_id: r.suggestion_id, response: reply.value }).then(show);
      };
      card.append(status, reply);
    }
    $("list").append(card);
  });
}

$("login").onsubmit = async e => {
  e.preventDefault();
  const phone = "+91" + $("phone").value;
  const { error } = otpSent
    ? await db.auth.verifyOtp({ phone, token: $("otp").value, type: "sms" })
    : await db.auth.signInWithOtp({ phone, options: { data: { name: $("name").value } } });
  say(error ? error.message : "");
  if (error) return;
  otpSent = !otpSent;
  $("otp").hidden = !otpSent;
  translate();
  $("loginBtn").textContent = t(otpSent ? "verify" : "send");
  if (!otpSent) show();
};

$("district").onchange = () => {
  const bengaluru = $("district").value === "Bengaluru Urban";
  $("corp").hidden = !bengaluru;
  $("corp").innerHTML = option("", "GBA / other") + Object.keys(CORPS).map(k => option(k, `Bengaluru ${k} City Corporation`)).join("");
  $("ward").max = 999;
};
$("corp").onchange = () => {
  $("ward").max = CORPS[$("corp").value] || 999;
  if ($("corp").value) $("town").value = `Bengaluru ${$("corp").value}`;
};

$("pincode").onchange = async () => {
  const res = await fetch(`${CONFIG.api}/pincode/${$("pincode").value}`);
  const data = await res.json();
  say(res.ok ? data.areas.join(", ") : data.detail);
};

$("locate").onclick = () => navigator.geolocation.getCurrentPosition(p => {
  setPoint(p.coords.latitude, p.coords.longitude);
  map.setView(point, 17);
}, err => say(err.message));

$("report").onsubmit = async e => {
  e.preventDefault();
  const { data: { session } } = await db.auth.getSession();
  const body = { category_id: +$("category").value, ward: +$("ward").value, latitude: point?.lat, longitude: point?.lng };
  ["title", "description", "district", "town", "address", "pincode"].forEach(k => body[k] = $(k).value);
  say("...");
  const res = await fetch(`${CONFIG.api}/suggestions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify(body)
  });
  if (!res.ok) return say("Could not submit. Check the fields.");
  $("report").reset();
  await show();
  say(t("done"));
};

$("lang").onchange = translate;
$("logout").onclick = async () => { await db.auth.signOut(); show(); };
translate();
show();
