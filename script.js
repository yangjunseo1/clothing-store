/* =====================================================================
   레드셀비지 쇼핑몰 — 기능 (script.js)
   ① 데이터: 맨 위 배열 (다음 주 DB 표로 옮길 부분)
   ② 저장소: 회원 · 주문 · 재고 · 장바구니를 브라우저(localStorage)에 저장
   ③ 화면 기능: 슬라이드 · 목록 · 검색 · 상세 · 장바구니 · 회원 · 체험 결제 · 마이페이지
   ===================================================================== */

/* =====================================================================
   ① 데이터 — 다음 주에 Supabase 표로 옮깁니다
   CATEGORIES → shop_products.category  /  PRODUCTS → shop_products
   GRADES → shop_profiles.grade
   ===================================================================== */
const CATEGORIES = [
  { id: "jeans",  name: "청바지", img: "https://images.unsplash.com/photo-1565084888279-aca607ecce0c?auto=format&fit=crop&w=900&q=80" },
  { id: "hoodie", name: "후드티", img: "https://images.unsplash.com/photo-1564557287817-3785e38ec1f5?auto=format&fit=crop&w=900&q=80" },
  { id: "shirt",  name: "셔츠",   img: "https://images.unsplash.com/photo-1642764873649-5c228ce3fe74?auto=format&fit=crop&w=900&q=80" },
  { id: "outer",  name: "아우터", img: "https://images.unsplash.com/photo-1555583743-991174c11425?auto=format&fit=crop&w=900&q=80" }
];

// 상품 사진: Unsplash (무료 사용 가능한 Unsplash License 사진)
const PRODUCTS = [
  { id: 1,  name: "셀비지 스트레이트 진", category: "jeans",  color: "인디고",       price: 89000,  stock: 20, img: "https://images.unsplash.com/photo-1714143136372-ddaf8b606da7?auto=format&fit=crop&w=900&q=80", tag: "베스트", sizes: ["28", "30", "32", "34", "36"], desc: "14oz 셀비지 데님. 허리부터 발목까지 곧게 떨어지는 기본 스트레이트 핏입니다." },
  { id: 2,  name: "와이드 데님 팬츠",     category: "jeans",  color: "미디엄 블루",  price: 79000,  stock: 14, img: "https://images.unsplash.com/photo-1624378440847-4a64ee1a889d?auto=format&fit=crop&w=900&q=80", tag: "",      sizes: ["26", "28", "30", "32", "34"], desc: "밑위가 넉넉하고 통이 넓은 와이드 핏. 스톤워시로 처음부터 부드럽게 입을 수 있어요." },
  { id: 3,  name: "빈티지 워싱 진",       category: "jeans",  color: "라이트 블루",  price: 75000,  stock: 3,  img: "https://images.unsplash.com/photo-1714143136367-7bb68f3f0669?auto=format&fit=crop&w=900&q=80", tag: "",      sizes: ["28", "30", "32", "34"],       desc: "여러 번 빤 것처럼 자연스럽게 색을 뺀 빈티지 워싱. 뒷주머니 스티치가 포인트입니다." },
  { id: 4,  name: "헤비 기모 후드",       category: "hoodie", color: "멜란지 그레이", price: 69000,  stock: 25, img: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80", tag: "베스트", sizes: ["S", "M", "L", "XL"],          desc: "420g 기모 원단과 2중 립 소매. 세탁해도 형태가 잘 유지됩니다." },
  { id: 5,  name: "오버핏 후드",          category: "hoodie", color: "화이트",       price: 69000,  stock: 12, img: "https://images.unsplash.com/photo-1601063476271-a159c71ab0b3?auto=format&fit=crop&w=900&q=80", tag: "신상품", sizes: ["S", "M", "L", "XL"],          desc: "어깨선이 내려간 오버핏 화이트 후드. 청바지 어떤 색과도 잘 어울려요." },
  { id: 6,  name: "후드 집업",            category: "hoodie", color: "블랙",         price: 79000,  stock: 8,  img: "https://images.unsplash.com/photo-1579572331145-5e53b299c64e?auto=format&fit=crop&w=900&q=80", tag: "",      sizes: ["S", "M", "L", "XL"],          desc: "금속 투웨이 지퍼를 단 블랙 집업. 셔츠 위에 걸치기 좋습니다." },
  { id: 7,  name: "릴랙스 후드",          category: "hoodie", color: "브라운",       price: 65000,  stock: 0,  img: "https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=900&q=80", tag: "",      sizes: ["M", "L", "XL"],               desc: "따뜻한 브라운 컬러의 릴랙스 핏 후드. 한 사이즈 작게 골라도 넉넉합니다." },
  { id: 8,  name: "옥스퍼드 셔츠",        category: "shirt",  color: "블루",         price: 49000,  stock: 18, img: "https://images.unsplash.com/photo-1602810316693-3667c854239a?auto=format&fit=crop&w=900&q=80", tag: "베스트", sizes: ["S", "M", "L", "XL"],          desc: "도톰한 옥스퍼드 원단의 기본 셔츠. 청바지와 입으면 가장 깔끔한 조합입니다." },
  { id: 9,  name: "옥스퍼드 셔츠",        category: "shirt",  color: "화이트",       price: 49000,  stock: 15, img: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=80", tag: "",      sizes: ["S", "M", "L", "XL"],          desc: "블루와 같은 원단의 화이트. 발표 날에도, 주말에도 손이 가는 셔츠입니다." },
  { id: 10, name: "플란넬 체크 셔츠",     category: "shirt",  color: "브라운 체크",  price: 59000,  stock: 9,  img: "https://images.unsplash.com/photo-1517384444713-ec340d75746d?auto=format&fit=crop&w=900&q=80", tag: "신상품", sizes: ["S", "M", "L", "XL"],          desc: "양면 기모 플란넬 원단. 후드티 위에 겹쳐 입거나 재킷처럼 걸쳐도 좋아요." },
  { id: 11, name: "데님 트러커 재킷",     category: "outer",  color: "라이트워시",   price: 129000, stock: 6,  img: "https://images.unsplash.com/photo-1543076447-215ad9ba6923?auto=format&fit=crop&w=900&q=80", tag: "베스트", sizes: ["S", "M", "L", "XL"],          desc: "가볍게 워싱한 클래식 트러커 재킷. 후드티 위에 레이어드하기 좋습니다." },
  { id: 12, name: "데님 셔츠 재킷",       category: "outer",  color: "인디고",       price: 119000, stock: 4,  img: "https://images.unsplash.com/photo-1611312449408-fcece27cdbb7?auto=format&fit=crop&w=900&q=80", tag: "",      sizes: ["M", "L", "XL"],               desc: "셔츠처럼 가볍게 입는 인디고 데님 재킷. 입을수록 색이 자연스럽게 빠집니다." }
];

const GRADES = [
  { id: 1, code: "GREEN",  name: "그린", minTotal: 0,       rate: 1, color: "#1E5B45", perks: ["가입 즉시 3,000P", "결제 금액 1% 적립"] },
  { id: 2, code: "SILVER", name: "실버", minTotal: 200000,  rate: 3, color: "#7C8580", perks: ["결제 금액 3% 적립", "생일 쿠폰 5,000P"] },
  { id: 3, code: "GOLD",   name: "골드", minTotal: 500000,  rate: 5, color: "#B88A1E", perks: ["결제 금액 5% 적립", "무료 밑단 수선"] },
  { id: 4, code: "RED",    name: "레드", minTotal: 1000000, rate: 7, color: "#B8282E", perks: ["결제 금액 7% 적립", "신상품 먼저 구매"] }
];

const SIGNUP_POINT = 3000;   // 가입 포인트
const MIN_USE_POINT = 1000;  // 이 포인트부터 사용 가능
const FREE_SHIPPING = 50000; // 이 금액 이상 무료배송
const SHIPPING_FEE = 3000;
const SLIDE_SECONDS = 6;     // 첫 화면 사진이 바뀌는 간격

/* =====================================================================
   ② 저장소 — 지금은 브라우저(localStorage)에 둡니다
   rs_members → shop_profiles   /   rs_orders → shop_orders · shop_order_items
   rs_stock   → shop_products.stock   /   rs_cart 는 브라우저에만 둡니다
   ===================================================================== */
const store = {
  get(key, fallback) { try { const v = localStorage.getItem("rs_" + key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; } },
  set(key, value) { try { localStorage.setItem("rs_" + key, JSON.stringify(value)); } catch (e) {} }
};
let members = store.get("members", {});   // { 이메일: 회원 한 명 }
let orders = store.get("orders", []);     // [ 주문 한 건 ]
let stock = store.get("stock", null);     // { 상품 id: 남은 수량 }
let session = store.get("session", null); // 로그인한 회원의 이메일
let cart = store.get("cart", []);         // [ { id, size, qty } ]
if (!stock) { stock = Object.fromEntries(PRODUCTS.map(p => [p.id, p.stock])); store.set("stock", stock); }
PRODUCTS.forEach(p => { if (stock[p.id] === undefined) stock[p.id] = p.stock; });

const me = () => (session && members[session]) || null;
const saveMembers = () => store.set("members", members);
const saveCart = () => { store.set("cart", cart); renderCart(); };

/* ---------- 공통 함수 ---------- */
const $ = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];
const won = n => (n || 0).toLocaleString("ko-KR") + "원";
const pts = n => (n || 0).toLocaleString("ko-KR") + "P";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const findProduct = id => PRODUCTS.find(p => p.id === id);
const stockOf = id => stock[id] ?? 0;
const catName = id => (CATEGORIES.find(c => c.id === id) || {}).name || "";
const gradeOf = total => [...GRADES].reverse().find(g => total >= g.minTotal);
const nextGrade = total => GRADES.find(g => g.minTotal > total);
const myGrade = () => (me() ? gradeOf(me().totalSpent) : GRADES[0]);
const today = () => new Date().toLocaleDateString("ko-KR");
const qtyInCart = id => cart.filter(c => c.id === id).reduce((s, c) => s + c.qty, 0);

async function hash(text) { // 연습용 비밀번호 암호화 (실제 서비스는 서버에서 처리)
  if (window.crypto && crypto.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map(x => x.toString(16).padStart(2, "0")).join("");
  }
  return btoa(unescape(encodeURIComponent(text)));
}
/* 사진이 안 열릴 때: 더 간단한 주소로 한 번 더 시도하고, 그래도 안 되면 상품 이름 상자를 보여 줍니다 */
function imgFail(img) {
  if (!img.dataset.retry && img.src.includes("images.unsplash.com")) {
    img.dataset.retry = "1";
    img.src = img.src.split("?")[0] + "?w=900";
    return;
  }
  const box = img.parentElement;
  img.style.display = "none";
  if (box && !box.classList.contains("noimg")) { box.classList.add("noimg"); box.dataset.alt = img.alt || "레드셀비지"; }
}
document.addEventListener("error", e => { if (e.target.tagName === "IMG") imgFail(e.target); }, true);

let toastTimer;
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 2600); }

/* ---------- 창 열기 · 닫기 ---------- */
let openLayer = null, lastFocus = null;
function open(el) {
  closeAll(true); lastFocus = document.activeElement; openLayer = el;
  el.classList.add("on"); el.setAttribute("aria-hidden", "false"); $("#scrim").classList.add("on");
  document.body.style.overflow = "hidden";
  setTimeout(() => { const f = el.querySelector("input,button:not(.x),select"); (f || el.querySelector(".x"))?.focus(); }, 50);
}
function closeAll(silent) {
  $$(".modal.on,.drawer.on").forEach(e => { e.classList.remove("on"); e.setAttribute("aria-hidden", "true"); });
  $("#scrim").classList.remove("on"); document.body.style.overflow = ""; openLayer = null;
  if (!silent && lastFocus) lastFocus.focus();
}
document.addEventListener("click", e => {
  if (e.target.closest("[data-close]") || e.target.id === "scrim" || e.target.classList.contains("modal")) closeAll();
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && openLayer) closeAll(); });

/* =====================================================================
   ③ 화면 기능
   ===================================================================== */

/* ---------- 머리말 ---------- */
function renderHeader() {
  const u = me();
  $("#accountBtn").textContent = u ? "마이페이지" : "로그인";
  if (u) {
    const g = gradeOf(u.totalSpent);
    $("#who").innerHTML = `<b>${esc(u.name)}</b>님 <span class="tier-chip" style="background:${g.color}">${g.name}</span><br>${pts(u.points)}`;
  } else $("#who").innerHTML = "";
}
$("#menu").innerHTML = CATEGORIES.map(c => `<li><a href="#shop" data-jump="${c.id}">${c.name}</a></li>`).join("") + `<li><a href="#membership">멤버십</a></li>`;
$("#accountBtn").onclick = () => (me() ? openMy() : openAuth("login"));

/* ---------- 첫 화면 슬라이드 ---------- */
const slidesEl = $("#slides"), N = slidesEl.children.length;
let cur = 0, timer = null;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
for (let i = 0; i < N; i++) {
  const b = document.createElement("button");
  b.setAttribute("aria-label", `${i + 1}번 사진`);
  b.onclick = () => go(i, true);
  $("#dots").appendChild(b);
}
function go(i, byUser) {
  cur = (i + N) % N;
  slidesEl.style.transform = `translateX(-${cur * 100}%)`;
  [...$("#dots").children].forEach((d, k) => d.setAttribute("aria-current", k === cur));
  [...slidesEl.children].forEach((s, k) => { s.setAttribute("aria-hidden", k !== cur); s.querySelectorAll("button").forEach(b => (b.tabIndex = k === cur ? 0 : -1)); });
  $("#counter").textContent = `${cur + 1} / ${N}`;
  if (byUser) startSlides();
}
function startSlides() { clearInterval(timer); if (!reduceMotion) timer = setInterval(() => go(cur + 1), SLIDE_SECONDS * 1000); }
$("#prev").onclick = () => go(cur - 1, true);
$("#next").onclick = () => go(cur + 1, true);
const hero = $(".hero");
hero.addEventListener("mouseenter", () => clearInterval(timer));
hero.addEventListener("mouseleave", startSlides);
let touchX = null;
hero.addEventListener("touchstart", e => (touchX = e.touches[0].clientX), { passive: true });
hero.addEventListener("touchend", e => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1), true);
  touchX = null;
});
go(0); startSlides();

/* ---------- 분류 · 검색 · 정렬 ---------- */
let filter = "all", keyword = "", sortBy = "rec";
function renderCats() {
  $("#cats").innerHTML = CATEGORIES.map(c => {
    return `<button class="cat" data-jump="${c.id}"><img src="${c.img}" alt="" loading="lazy"><span>${c.name}<small>${PRODUCTS.filter(p => p.category === c.id).length}</small></span></button>`;
  }).join("");
  $("#filters").innerHTML = [{ id: "all", name: "전체" }, ...CATEGORIES].map(c => {
    const n = c.id === "all" ? PRODUCTS.length : PRODUCTS.filter(p => p.category === c.id).length;
    return `<button data-cat="${c.id}" aria-pressed="${c.id === filter}">${c.name}<span class="n">${n}</span></button>`;
  }).join("");
}
function setFilter(c) { filter = c; keyword = ""; $("#q").value = ""; renderCats(); renderGrid(); }
$("#filters").addEventListener("click", e => { const b = e.target.closest("[data-cat]"); if (b) setFilter(b.dataset.cat); });
$("#searchForm").addEventListener("submit", e => { e.preventDefault(); keyword = $("#q").value.trim(); filter = "all"; renderCats(); renderGrid(); });
$("#q").addEventListener("input", () => { keyword = $("#q").value.trim(); renderGrid(); });
$("#sort").addEventListener("change", e => { sortBy = e.target.value; renderGrid(); });
document.addEventListener("click", e => {
  const el = e.target.closest("[data-jump]");
  if (!el) return;
  e.preventDefault(); closeAll(true);
  if (el.dataset.jump === "membership") { $("#membership").scrollIntoView(); return; }
  setFilter(el.dataset.jump); $("#shop").scrollIntoView();
});

/* ---------- 상품 목록 ---------- */
function tagHtml(p) {
  const left = stockOf(p.id);
  if (left === 0) return `<span class="tag k">품절</span>`;
  if (left <= 5) return `<span class="tag y">${left}개 남음</span>`;
  if (p.tag) return `<span class="tag ${p.tag === "신상품" ? "g" : ""}">${p.tag}</span>`;
  return "";
}
function renderGrid() {
  const g = myGrade(), k = keyword.toLowerCase();
  const list = PRODUCTS.filter(p => (filter === "all" || p.category === filter) &&
    (!k || p.name.toLowerCase().includes(k) || p.color.toLowerCase().includes(k) || catName(p.category).includes(k)));
  if (sortBy === "low") list.sort((a, b) => a.price - b.price);
  if (sortBy === "high") list.sort((a, b) => b.price - a.price);
  if (sortBy === "new") list.sort((a, b) => (b.tag === "신상품") - (a.tag === "신상품") || b.id - a.id);
  if (sortBy === "rec") list.sort((a, b) => (stockOf(b.id) > 0) - (stockOf(a.id) > 0) || (b.tag === "베스트") - (a.tag === "베스트"));
  $("#result").textContent = keyword ? `'${keyword}' 검색 결과 ${list.length}개` : `${filter === "all" ? "전체" : catName(filter)} ${list.length}개`;
  $("#grid").innerHTML = list.length ? list.map(p => {
    const left = stockOf(p.id);
    return `
    <button class="card${left === 0 ? " soldout" : ""}" data-id="${p.id}" aria-label="${esc(p.name)} ${esc(p.color)} 상세 보기">
      <div class="ph"><img src="${p.img}" alt="${esc(p.color)} ${esc(p.name)}" loading="lazy">${tagHtml(p)}</div>
      <h3>${esc(p.name)}</h3><div class="meta">${catName(p.category)} · ${esc(p.color)}</div>
      <div class="price">${won(p.price)}</div>
      <div class="stock ${left <= 5 ? "low" : ""}">${left === 0 ? "품절" : `재고 ${left}개`}</div>
      <div class="pt">${pts(Math.floor(p.price * g.rate / 100))} 적립${me() ? "" : " (그린 기준)"}</div>
    </button>`;
  }).join("") : `<p class="empty empty-grid">찾는 상품이 없어요. 다른 이름으로 검색해 보세요.</p>`;
}
$("#grid").addEventListener("click", e => { const c = e.target.closest(".card"); if (c) openProduct(+c.dataset.id); });

/* ---------- 상품 상세 ---------- */
function openProduct(id) {
  const p = findProduct(id), left = stockOf(id), out = left === 0;
  let size = null, qty = 1;
  const room = () => stockOf(id) - qtyInCart(id);
  $("#pdBody").innerHTML = `
    <img src="${p.img}" alt="${esc(p.color)} ${esc(p.name)}">
    <div class="inner">
      <span class="hint">${catName(p.category)} · ${esc(p.color)}</span>
      <h2 id="pdName">${esc(p.name)}</h2>
      <div class="price">${won(p.price)}</div>
      <div class="pt" style="color:var(--green);font-weight:500">구매 시 ${pts(Math.floor(p.price * myGrade().rate / 100))} 적립</div>
      <p class="desc">${esc(p.desc)}</p>
      <p class="stock-line ${left <= 5 ? "low" : ""}">${out ? "품절된 상품이에요" : `재고 ${left}개`}${qtyInCart(id) ? ` · 장바구니에 ${qtyInCart(id)}개` : ""}</p>
      <b style="font-size:14px">사이즈</b>
      <div class="sizes" id="pdSizes">${p.sizes.map(s => `<button aria-pressed="false" data-s="${s}" ${out ? "disabled" : ""}>${s}</button>`).join("")}</div>
      <b style="font-size:14px">수량</b>
      <div><div class="qty"><button id="qm" aria-label="수량 줄이기" ${out ? "disabled" : ""}>−</button><span id="qv">1</span><button id="qp" aria-label="수량 늘리기" ${out ? "disabled" : ""}>+</button></div></div>
      <p class="err" id="pdErr"></p>
      <div class="actions"><button class="btn ghost" id="addCart" style="flex:1" ${out ? "disabled" : ""}>장바구니 담기</button><button class="btn" id="buyNow" style="flex:1" ${out ? "disabled" : ""}>${out ? "품절" : "바로 구매"}</button></div>
    </div>`;
  $("#pdSizes").onclick = e => {
    const b = e.target.closest("button"); if (!b) return;
    size = b.dataset.s; $("#pdErr").textContent = "";
    $("#pdSizes").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
  };
  $("#qm").onclick = () => { qty = Math.max(1, qty - 1); $("#qv").textContent = qty; };
  $("#qp").onclick = () => {
    if (qty >= room()) { $("#pdErr").textContent = `재고가 ${left}개라 더 담을 수 없어요.`; return; }
    qty++; $("#qv").textContent = qty;
  };
  const add = () => {
    if (!size) { $("#pdErr").textContent = "사이즈를 선택해 주세요."; return false; }
    if (qty > room()) { $("#pdErr").textContent = room() > 0 ? `${room()}개까지 더 담을 수 있어요.` : "이미 재고만큼 담았어요."; return false; }
    const item = cart.find(c => c.id === id && c.size === size);
    item ? (item.qty += qty) : cart.push({ id, size, qty });
    saveCart(); return true;
  };
  $("#addCart").onclick = () => { if (add()) { closeAll(); toast("장바구니에 담았어요."); } };
  $("#buyNow").onclick = () => { if (add()) startCheckout(); };
  open($("#productModal"));
}

/* ---------- 장바구니 (수량 바꾸기 · 삭제 · 합계) ---------- */
const subtotal = () => cart.reduce((s, c) => s + findProduct(c.id).price * c.qty, 0);
const shippingOf = sub => (sub === 0 || sub >= FREE_SHIPPING ? 0 : SHIPPING_FEE);
function renderCart() {
  cart = cart.filter(c => findProduct(c.id));
  const n = cart.reduce((s, c) => s + c.qty, 0);
  $("#cartCount").hidden = !n; $("#cartCount").textContent = n;
  if (!cart.length) {
    $("#cartBody").innerHTML = `<div class="empty"><p>장바구니가 비어 있어요.</p><button class="btn green" data-jump="all">상품 보러 가기</button></div>`;
    $("#cartFoot").innerHTML = ""; return;
  }
  $("#cartBody").innerHTML = cart.map((c, i) => {
    const p = findProduct(c.id);
    return `
    <div class="line-item"><img src="${p.img}" alt="">
      <div><h4>${esc(p.name)}</h4><div class="opt">${esc(p.color)} / ${c.size} · 재고 ${stockOf(c.id)}개</div>
        <div class="qty"><button data-q="-1" data-i="${i}" aria-label="수량 줄이기">−</button><span>${c.qty}</span><button data-q="1" data-i="${i}" aria-label="수량 늘리기">+</button></div></div>
      <div style="text-align:right"><b>${won(p.price * c.qty)}</b><br><button class="rm" data-rm="${i}">삭제</button></div>
    </div>`;
  }).join("");
  const sub = subtotal(), ship = shippingOf(sub);
  $("#cartFoot").innerHTML = `
    <div class="sum-row"><span>상품 금액</span><span>${won(sub)}</span></div>
    <div class="sum-row"><span>배송비</span><span>${ship ? won(ship) : "무료"}</span></div>
    ${ship ? `<p class="hint" style="margin:2px 0">${won(FREE_SHIPPING - sub)} 더 담으면 무료배송</p>` : ""}
    <div class="sum-row total"><span>합계</span><span>${won(sub + ship)}</span></div>
    <button class="btn block" id="toCheckout" style="margin-top:14px">주문하기</button>`;
  $("#toCheckout").onclick = startCheckout;
}
$("#cartBody").addEventListener("click", e => {
  const q = e.target.closest("[data-q]"), r = e.target.closest("[data-rm]");
  if (q) {
    const c = cart[q.dataset.i];
    if (+q.dataset.q > 0 && qtyInCart(c.id) >= stockOf(c.id)) { toast(`재고가 ${stockOf(c.id)}개라 더 담을 수 없어요.`); return; }
    c.qty = Math.max(1, c.qty + +q.dataset.q); saveCart();
  }
  if (r) { cart.splice(r.dataset.rm, 1); saveCart(); }
});
$("#cartBtn").onclick = () => { renderCart(); open($("#cart")); };

/* ---------- 회원가입 · 로그인 ---------- */
let afterLogin = null;
function openAuth(tab) { switchTab(tab); open($("#authModal")); }
function switchTab(tab) {
  $$("[data-tab]").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === tab));
  $("#loginForm").hidden = tab !== "login"; $("#signupForm").hidden = tab !== "signup";
  $("#loginErr").textContent = ""; $("#signupErr").textContent = "";
}
$(".tabs").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (b) switchTab(b.dataset.tab); });
function loggedIn(msg) {
  closeAll(true); renderAll(); toast(msg);
  if (afterLogin) { const fn = afterLogin; afterLogin = null; fn(); }
}
$("#signupForm").onsubmit = async e => {
  e.preventDefault();
  const f = e.target, err = $("#signupErr");
  const name = f.name.value.trim(), email = f.email.value.trim().toLowerCase(), phone = f.phone.value.trim();
  if (!name) return (err.textContent = "이름을 입력해 주세요.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return (err.textContent = "이메일 형식을 확인해 주세요.");
  if (members[email]) return (err.textContent = "이미 가입된 이메일이에요. 로그인 탭을 이용해 주세요.");
  if (f.pw.value.length < 8) return (err.textContent = "비밀번호는 8자 이상이어야 해요.");
  if (f.pw.value !== f.pw2.value) return (err.textContent = "비밀번호 확인이 일치하지 않아요.");
  if (!/^01[0-9]-?\d{3,4}-?\d{4}$/.test(phone)) return (err.textContent = "휴대폰 번호를 확인해 주세요.");
  if (!f.agree.checked) return (err.textContent = "필수 약관에 동의해 주세요.");
  members[email] = {
    name, email, phone, pw: await hash(f.pw.value), mkt: f.mkt.checked,
    points: SIGNUP_POINT, totalSpent: 0, joinedAt: today(),
    history: [{ date: today(), text: "회원가입 축하 포인트", amount: SIGNUP_POINT }]
  };
  saveMembers(); session = email; store.set("session", session); f.reset();
  loggedIn(`${name}님, 가입을 환영해요! ${pts(SIGNUP_POINT)}가 적립됐어요.`);
};
$("#loginForm").onsubmit = async e => {
  e.preventDefault();
  const f = e.target, email = f.email.value.trim().toLowerCase(), u = members[email];
  if (!u || u.pw !== (await hash(f.pw.value))) return ($("#loginErr").textContent = "이메일 또는 비밀번호가 맞지 않아요.");
  session = email; store.set("session", session); f.reset();
  loggedIn(`${u.name}님, 다시 오셨네요.`);
};

/* ---------- 마이페이지 ---------- */
function openMy() {
  const u = me(), g = gradeOf(u.totalSpent), ng = nextGrade(u.totalSpent);
  const pct = ng ? Math.round((u.totalSpent - g.minTotal) / (ng.minTotal - g.minTotal) * 100) : 100;
  const myOrders = orders.filter(o => o.email === u.email).reverse();
  $("#myBody").innerHTML = `
    <h2>${esc(u.name)}님</h2>
    <p style="margin:0"><span class="tier-chip" style="background:${g.color}">${g.name}</span> 결제 금액의 ${g.rate}% 적립 · ${u.joinedAt} 가입</p>
    <div class="box">
      <div class="sum-row"><span>보유 포인트</span><b>${pts(u.points)}</b></div>
      <div class="sum-row"><span>누적 구매 금액</span><span>${won(u.totalSpent)}</span></div>
      <div class="progress" aria-hidden="true"><i style="width:${pct}%"></i></div>
      <p class="hint" style="margin:0">${ng ? `${won(ng.minTotal - u.totalSpent)} 더 구매하면 ${ng.name} 등급 (${ng.rate}% 적립)` : "최고 등급이에요. 감사합니다!"}</p>
    </div>
    <b>주문 내역 (${myOrders.length}건)</b>
    <div class="mini-list">${myOrders.length ? myOrders.map(o => `
      <div class="order-card"><div class="top"><span>${o.date} · ${o.orderNo}</span><b>${won(o.paid)}</b></div>
        <div class="items">${o.items.map(i => `${esc(i.name)}(${esc(i.color)}/${i.size}) ${i.qty}개`).join(", ")}</div>
        <div class="items">${o.payMethod} · 포인트 사용 ${pts(o.usedPoint)} · 적립 ${pts(o.earnedPoint)}</div></div>`).join("") : `<p class="hint">아직 주문이 없어요.</p>`}</div>
    <b style="display:block;margin-top:18px">포인트 내역</b>
    <ul class="history mini-list">${u.history.slice().reverse().map(h => `<li><span>${h.date} ${esc(h.text)}</span><span class="${h.amount > 0 ? "plus" : "minus"}">${h.amount > 0 ? "+" : ""}${pts(h.amount)}</span></li>`).join("")}</ul>
    <button class="btn ghost block" id="logout" style="margin-top:20px">로그아웃</button>`;
  $("#logout").onclick = () => { session = null; store.set("session", null); closeAll(); renderAll(); toast("로그아웃했어요."); };
  open($("#myModal"));
}

/* ---------- 체험 결제 (주문 내역만 남기기) ---------- */
function startCheckout() {
  if (!cart.length) return;
  if (!me()) { afterLogin = startCheckout; openAuth("login"); toast("주문하려면 로그인해 주세요."); return; }
  const short = cart.find(c => qtyInCart(c.id) > stockOf(c.id));
  if (short) { toast(`재고가 부족해요: ${findProduct(short.id).name}`); renderCart(); open($("#cart")); return; }
  const u = me(), g = gradeOf(u.totalSpent), sub = subtotal(), ship = shippingOf(sub);
  $("#checkoutBody").innerHTML = `
    <h2>주문/결제</h2>
    <div class="box">${cart.map(c => { const p = findProduct(c.id); return `<div class="sum-row"><span>${esc(p.name)} (${esc(p.color)}/${c.size}) × ${c.qty}</span><span>${won(p.price * c.qty)}</span></div>`; }).join("")}</div>
    <label class="f">받는 분<input id="coName" value="${esc(u.name)}" autocomplete="name"></label>
    <label class="f">연락처<input id="coPhone" value="${esc(u.phone)}" autocomplete="tel"></label>
    <label class="f">배송 주소<input id="coAddr" placeholder="도로명 주소와 상세 주소" autocomplete="street-address"></label>
    <b style="font-size:14px">포인트 사용</b> <span class="hint">보유 ${pts(u.points)} · ${pts(MIN_USE_POINT)}부터 사용 가능</span>
    <div class="point-use" style="margin:6px 0 16px"><input id="coPoint" type="number" min="0" step="100" value="0" inputmode="numeric" style="padding:11px 12px;border:1px solid var(--line);border-radius:4px;background:var(--surface)"><button class="btn ghost" id="useAll" type="button">전액 사용</button></div>
    <b style="font-size:14px">결제 수단</b>
    <div class="pay-methods">
      <label><input type="radio" name="pay" value="신용카드" checked>신용카드</label>
      <label><input type="radio" name="pay" value="계좌이체">계좌이체</label>
      <label><input type="radio" name="pay" value="간편결제">간편결제</label>
    </div>
    <div class="box" id="coSum"></div>
    <p class="err" id="coErr"></p>
    <button class="btn block" id="payBtn"></button>
    <p class="hint" style="text-align:center;margin-top:10px">체험 결제입니다. 실제 금액이 청구되지 않아요.</p>`;
  const maxUse = Math.min(u.points, sub + ship);
  const calc = () => {
    let use = Math.floor((+$("#coPoint").value || 0) / 100) * 100;
    use = Math.max(0, Math.min(use, maxUse));
    const valid = use === 0 || use >= MIN_USE_POINT;
    const paid = sub + ship - (valid ? use : 0), earn = Math.floor(paid * g.rate / 100);
    $("#coSum").innerHTML = `
      <div class="sum-row"><span>상품 금액</span><span>${won(sub)}</span></div>
      <div class="sum-row"><span>배송비</span><span>${ship ? won(ship) : "무료"}</span></div>
      <div class="sum-row"><span>포인트 사용</span><span class="minus">−${won(valid ? use : 0)}</span></div>
      <div class="sum-row total"><span>결제 금액</span><span>${won(paid)}</span></div>
      <div class="sum-row" style="color:var(--green)"><span>${g.name} 등급 적립 (${g.rate}%)</span><b>+${pts(earn)}</b></div>`;
    $("#coErr").textContent = valid ? "" : `포인트는 ${pts(MIN_USE_POINT)}부터 사용할 수 있어요.`;
    $("#payBtn").textContent = `${won(paid)} 결제하기`;
    return { use: valid ? use : 0, paid, earn, valid };
  };
  $("#coPoint").oninput = calc;
  $("#useAll").onclick = () => { $("#coPoint").value = Math.floor(maxUse / 100) * 100; calc(); };
  calc();
  $("#payBtn").onclick = () => {
    const r = calc(); if (!r.valid) return;
    const receiver = $("#coName").value.trim(), phone = $("#coPhone").value.trim(), address = $("#coAddr").value.trim();
    if (!receiver || !phone || address.length < 5) return ($("#coErr").textContent = "받는 분, 연락처, 배송 주소를 모두 입력해 주세요.");
    const btn = $("#payBtn"); btn.disabled = true; btn.textContent = "결제를 진행하고 있어요…";
    setTimeout(() => finishOrder(r, { receiver, phone, address, payMethod: $("[name=pay]:checked").value }), 900);
  };
  open($("#checkoutModal"));
}
function finishOrder(r, ship) {
  const u = me(), before = gradeOf(u.totalSpent), sub = subtotal();
  const orderNo = "RS" + Date.now().toString().slice(-8);
  // 주문 한 건 (shop_orders) + 주문에 담긴 상품들 (shop_order_items)
  orders.push({
    orderNo, email: u.email, date: today(), ...ship,
    items: cart.map(c => { const p = findProduct(c.id); return { productId: p.id, name: p.name, color: p.color, size: c.size, qty: c.qty, price: p.price }; }),
    subtotal: sub, shipping: shippingOf(sub), usedPoint: r.use, paid: r.paid, earnedPoint: r.earn
  });
  store.set("orders", orders);
  cart.forEach(c => (stock[c.id] -= c.qty)); store.set("stock", stock);
  if (r.use) { u.points -= r.use; u.history.push({ date: today(), text: `주문 ${orderNo} 포인트 사용`, amount: -r.use }); }
  u.points += r.earn; u.history.push({ date: today(), text: `주문 ${orderNo} 구매 적립`, amount: r.earn });
  u.totalSpent += r.paid;
  const after = gradeOf(u.totalSpent);
  saveMembers(); cart = []; saveCart(); renderAll();
  $("#checkoutBody").innerHTML = `
    <div class="done-icon" aria-hidden="true">✓</div>
    <h2>주문이 완료됐어요</h2>
    <p>주문번호 <b>${orderNo}</b> · ${ship.payMethod}</p>
    <div class="box">
      <div class="sum-row"><span>결제 금액</span><b>${won(r.paid)}</b></div>
      <div class="sum-row" style="color:var(--green)"><span>적립 포인트</span><b>+${pts(r.earn)}</b></div>
      <div class="sum-row"><span>현재 보유 포인트</span><span>${pts(u.points)}</span></div>
    </div>
    ${after.id !== before.id ? `<p style="background:var(--thread);color:#1A1D1B;padding:12px 14px;font-weight:700">축하해요! ${after.name} 등급이 됐어요. 다음 주문부터 ${after.rate}% 적립돼요.</p>` : ""}
    <p class="hint">주문 내역은 마이페이지에서 확인할 수 있어요. 상품은 2~3일 안에 출고됩니다.</p>
    <button class="btn green block" data-close>쇼핑 계속하기</button>`;
}

/* ---------- 멤버십 표 ---------- */
function renderTiers() {
  const u = me(), mine = u ? gradeOf(u.totalSpent).id : null;
  $("#tiers").innerHTML = GRADES.map(g => `
    <div class="tier ${g.id === mine ? "mine" : ""}">
      <div class="bar" style="background:${g.color}"></div>
      <h3 style="color:${g.color}">${g.name}</h3>
      <div class="hint">${g.minTotal ? `누적 ${won(g.minTotal)} 이상` : "가입 즉시"}</div>
      <div class="rate">${g.rate}<small>% 적립</small></div>
      <ul>${g.perks.map(t => `<li>${t}</li>`).join("")}</ul>
    </div>`).join("");
}

function renderAll() { renderHeader(); renderCats(); renderGrid(); renderCart(); renderTiers(); }
renderAll();
