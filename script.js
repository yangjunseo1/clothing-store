/* =====================================================================
   레드셀비지 쇼핑몰 — 기능 (script.js)
   상품 · 회원 · 주문은 Supabase 표에서 읽고 씁니다. 연결은 db.js 의 db.
     상품   → shop_products        (읽기만)
     회원   → auth.users + shop_profiles (grade · points · role 은 읽기만)
     주문   → shop_orders + shop_order_items
     장바구니 → 브라우저에만 둡니다 (주문 전까지는 DB 에 남길 필요가 없어서)
   ===================================================================== */

/* ---------- 화면에서만 쓰는 고정 값 (상품 데이터는 표에 있습니다) ---------- */
// 분류 메뉴 순서와 분류 사진 (분류 이름은 shop_products.category 값과 같아야 합니다)
const CATEGORY_INFO = {
  "청바지": "https://images.unsplash.com/photo-1565084888279-aca607ecce0c?auto=format&fit=crop&w=900&q=80",
  "후드티": "https://images.unsplash.com/photo-1564557287817-3785e38ec1f5?auto=format&fit=crop&w=900&q=80",
  "셔츠":   "https://images.unsplash.com/photo-1642764873649-5c228ce3fe74?auto=format&fit=crop&w=900&q=80",
  "아우터": "https://images.unsplash.com/photo-1555583743-991174c11425?auto=format&fit=crop&w=900&q=80"
};
// 분류별 사이즈 (화면에서 고르기만 하고 표에는 저장하지 않습니다)
const SIZES = { "청바지": ["28", "30", "32", "34", "36"], default: ["S", "M", "L", "XL"] };

// 회원 등급: code 는 shop_profiles.grade 에 들어 있는 값
const GRADES = [
  { code: "WELCOME", name: "그린", minTotal: 0,       rate: 1, color: "#1E5B45", perks: ["가입 즉시 3,000P", "결제 금액 1% 적립"] },
  { code: "SILVER",  name: "실버", minTotal: 200000,  rate: 3, color: "#7C8580", perks: ["결제 금액 3% 적립", "생일 쿠폰 5,000P"] },
  { code: "GOLD",    name: "골드", minTotal: 500000,  rate: 5, color: "#B88A1E", perks: ["결제 금액 5% 적립", "무료 밑단 수선"] },
  { code: "VIP",     name: "레드", minTotal: 1000000, rate: 7, color: "#B8282E", perks: ["결제 금액 7% 적립", "신상품 먼저 구매"] }
];
const SLIDE_SECONDS = 6;

/* ---------- 상태 ---------- */
let PRODUCTS = [];   // shop_products 에서 읽어 온 상품
let me = null;       // 로그인한 회원의 shop_profiles 한 줄 (없으면 null)
let cart = [];       // [ { id: 표의 상품 id, size, qty } ]
try { cart = JSON.parse(localStorage.getItem("rs_cart")) || []; } catch (e) { cart = []; }
const saveCart = () => { try { localStorage.setItem("rs_cart", JSON.stringify(cart)); } catch (e) {} renderCart(); };

/* ---------- 공통 함수 ---------- */
const $ = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];
const won = n => (n || 0).toLocaleString("ko-KR") + "원";
const pts = n => (n || 0).toLocaleString("ko-KR") + "P";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const findProduct = id => PRODUCTS.find(p => p.id === id);
const categories = () => [...new Set(PRODUCTS.map(p => p.category))];
const sizesOf = p => SIZES[p.category] || SIZES.default;
const gradeByCode = code => GRADES.find(g => g.code === code) || GRADES[0];
const myGrade = () => (me ? gradeByCode(me.grade) : GRADES[0]);
const qtyInCart = id => cart.filter(c => c.id === id).reduce((s, c) => s + c.qty, 0);
const dateOf = d => new Date(d).toLocaleDateString("ko-KR");

// Supabase 오류를 알아듣기 쉬운 말로
function errorText(error) {
  const m = (error && (error.message || String(error))) || "";
  if (/Invalid login credentials/i.test(m)) return "이메일 또는 비밀번호가 맞지 않아요.";
  if (/already registered|already been registered/i.test(m)) return "이미 가입된 이메일이에요. 로그인 탭을 이용해 주세요.";
  if (/Email not confirmed/i.test(m)) return "이메일 확인이 켜져 있어요. Supabase 에서 Confirm email 을 꺼 주세요.";
  if (/Password should be at least/i.test(m)) return "비밀번호는 6자 이상이어야 해요.";
  if (/rate limit/i.test(m)) return "요청이 많아요. 잠시 후 다시 시도해 주세요.";
  if (/Failed to fetch|NetworkError/i.test(m)) return "인터넷 연결을 확인해 주세요.";
  return m || "알 수 없는 오류가 생겼어요.";
}

/* 사진이 안 열릴 때: 더 간단한 주소로 한 번 더 → 그래도 안 되면 상품 이름 상자 */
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
   DB 읽기
   ===================================================================== */
// 상품: SELECT * FROM shop_products WHERE is_active = true ORDER BY id
async function loadProducts() {
  const { data, error } = await db.from("shop_products").select("*").eq("is_active", true).order("id");
  if (error) {
    console.error("상품 읽기 실패:", error.message);
    $("#grid").innerHTML = `<p class="empty empty-grid">상품을 불러오지 못했어요. (${esc(errorText(error))})</p>`;
    PRODUCTS = [];
    return;
  }
  PRODUCTS = data.map(r => ({
    id: r.id,
    name: r.name,
    category: r.category,
    price: r.price,
    stock: r.stock ?? 0,
    img: r.image_url || "",
    desc: r.description || ""
  }));
  cart = cart.filter(c => findProduct(c.id)); // 표에 없는 상품은 장바구니에서 정리
}

// 내 정보: SELECT * FROM shop_profiles WHERE id = 내 id
async function loadMe() {
  const { data: { session } } = await db.auth.getSession();
  if (!session) { me = null; return; }
  const { data, error } = await db.from("shop_profiles").select("*").eq("id", session.user.id).single();
  if (error) console.error("회원 정보 읽기 실패:", error.message);
  me = error ? null : data;
}

/* =====================================================================
   화면 기능
   ===================================================================== */

/* ---------- 머리말 : 로그인 중이면 「이름 님 · 로그아웃」 ---------- */
function renderHeader() {
  $("#menu").innerHTML = categories().map(c => `<li><a href="#shop" data-jump="${esc(c)}">${esc(c)}</a></li>`).join("") + `<li><a href="#membership">멤버십</a></li>`;
  if (me) {
    const g = myGrade();
    $("#who").innerHTML = `<b>${esc(me.name)}</b> 님 <span class="tier-chip" style="background:${g.color}">${g.name}</span><br>${pts(me.points)}`;
    $("#accountBtn").textContent = "마이페이지";
    $("#logoutBtn").hidden = false;
  } else {
    $("#who").innerHTML = "";
    $("#accountBtn").textContent = "로그인";
    $("#logoutBtn").hidden = true;
  }
}
$("#accountBtn").onclick = () => (me ? openMy() : openAuth("login"));
$("#logoutBtn").onclick = logout;
async function logout() {
  await db.auth.signOut();
  me = null; closeAll(true); renderAll(); toast("로그아웃했어요.");
}

/* ---------- 첫 화면 슬라이드 (6초마다) ---------- */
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

/* ---------- 분류 · 검색 · 정렬 (표에서 읽은 상품으로) ---------- */
let filter = "all", keyword = "", sortBy = "rec";
function renderCats() {
  $("#cats").innerHTML = categories().map(c => {
    const img = CATEGORY_INFO[c] || (PRODUCTS.find(p => p.category === c) || {}).img || "";
    return `<button class="cat" data-jump="${esc(c)}"><img src="${img}" alt="${esc(c)}" loading="lazy"><span>${esc(c)}<small>${PRODUCTS.filter(p => p.category === c).length}</small></span></button>`;
  }).join("");
  $("#filters").innerHTML = ["all", ...categories()].map(c => {
    const n = c === "all" ? PRODUCTS.length : PRODUCTS.filter(p => p.category === c).length;
    return `<button data-cat="${esc(c)}" aria-pressed="${c === filter}">${c === "all" ? "전체" : esc(c)}<span class="n">${n}</span></button>`;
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
  if (p.stock === 0) return `<span class="tag k">품절</span>`;
  if (p.stock <= 5) return `<span class="tag y">${p.stock}개 남음</span>`;
  return "";
}
function renderGrid() {
  if (!PRODUCTS.length) return;
  const g = myGrade(), k = keyword.toLowerCase();
  const list = PRODUCTS.filter(p => (filter === "all" || p.category === filter) &&
    (!k || p.name.toLowerCase().includes(k) || p.category.includes(k)));
  if (sortBy === "low") list.sort((a, b) => a.price - b.price);
  if (sortBy === "high") list.sort((a, b) => b.price - a.price);
  if (sortBy === "new") list.sort((a, b) => b.id - a.id);
  if (sortBy === "rec") list.sort((a, b) => (b.stock > 0) - (a.stock > 0) || a.id - b.id);
  $("#result").textContent = keyword ? `'${keyword}' 검색 결과 ${list.length}개` : `${filter === "all" ? "전체" : filter} ${list.length}개`;
  $("#grid").innerHTML = list.length ? list.map(p => `
    <button class="card${p.stock === 0 ? " soldout" : ""}" data-id="${p.id}" aria-label="${esc(p.name)} 상세 보기">
      <div class="ph"><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy">${tagHtml(p)}</div>
      <h3>${esc(p.name)}</h3><div class="meta">${esc(p.category)}</div>
      <div class="price">${won(p.price)}</div>
      <div class="stock ${p.stock <= 5 ? "low" : ""}">${p.stock === 0 ? "품절" : `재고 ${p.stock}개`}</div>
      <div class="pt">${pts(Math.floor(p.price * g.rate / 100))} 적립${me ? "" : " (그린 기준)"}</div>
    </button>`).join("") : `<p class="empty empty-grid">찾는 상품이 없어요. 다른 이름으로 검색해 보세요.</p>`;
}
$("#grid").addEventListener("click", e => { const c = e.target.closest(".card"); if (c) openProduct(+c.dataset.id); });

/* ---------- 상품 상세 ---------- */
function openProduct(id) {
  const p = findProduct(id), out = p.stock === 0;
  let size = null, qty = 1;
  const room = () => p.stock - qtyInCart(id);
  $("#pdBody").innerHTML = `
    <img src="${esc(p.img)}" alt="${esc(p.name)}">
    <div class="inner">
      <span class="hint">${esc(p.category)}</span>
      <h2 id="pdName">${esc(p.name)}</h2>
      <div class="price">${won(p.price)}</div>
      <div class="pt" style="color:var(--green);font-weight:500">구매 시 ${pts(Math.floor(p.price * myGrade().rate / 100))} 적립 예정</div>
      ${p.desc ? `<p class="desc">${esc(p.desc)}</p>` : ""}
      <p class="stock-line ${p.stock <= 5 ? "low" : ""}">${out ? "품절된 상품이에요" : `재고 ${p.stock}개`}${qtyInCart(id) ? ` · 장바구니에 ${qtyInCart(id)}개` : ""}</p>
      <b style="font-size:14px">사이즈</b>
      <div class="sizes" id="pdSizes">${sizesOf(p).map(s => `<button aria-pressed="false" data-s="${s}" ${out ? "disabled" : ""}>${s}</button>`).join("")}</div>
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
    if (qty >= room()) { $("#pdErr").textContent = `재고가 ${p.stock}개라 더 담을 수 없어요.`; return; }
    qty++; $("#qv").textContent = qty;
  };
  const add = () => {
    if (!size) { $("#pdErr").textContent = "사이즈를 선택해 주세요."; return false; }
    if (qty > room()) { $("#pdErr").textContent = room() > 0 ? `${room()}개까지 더 담을 수 있어요.` : "이미 재고만큼 담았어요."; return false; }
    const item = cart.find(c => c.id === id && c.size === size);
    item ? (item.qty += qty) : cart.push({ id, size, qty });   // 장바구니에는 표의 id 를 담습니다
    saveCart(); return true;
  };
  $("#addCart").onclick = () => { if (add()) { closeAll(); toast("장바구니에 담았어요."); } };
  $("#buyNow").onclick = () => { if (add()) startCheckout(); };
  open($("#productModal"));
}

/* ---------- 장바구니 (수량 바꾸기 · 삭제 · 합계) ---------- */
const subtotal = () => cart.reduce((s, c) => s + (findProduct(c.id)?.price || 0) * c.qty, 0);
function renderCart() {
  const n = cart.reduce((s, c) => s + c.qty, 0);
  $("#cartCount").hidden = !n; $("#cartCount").textContent = n;
  const lines = cart.filter(c => findProduct(c.id));
  if (!lines.length) {
    $("#cartBody").innerHTML = `<div class="empty"><p>장바구니가 비어 있어요.</p><button class="btn green" data-jump="all">상품 보러 가기</button></div>`;
    $("#cartFoot").innerHTML = ""; return;
  }
  $("#cartBody").innerHTML = cart.map((c, i) => {
    const p = findProduct(c.id); if (!p) return "";
    return `
    <div class="line-item"><img src="${esc(p.img)}" alt="${esc(p.name)}">
      <div><h4>${esc(p.name)}</h4><div class="opt">사이즈 ${c.size} · 재고 ${p.stock}개</div>
        <div class="qty"><button data-q="-1" data-i="${i}" aria-label="수량 줄이기">−</button><span>${c.qty}</span><button data-q="1" data-i="${i}" aria-label="수량 늘리기">+</button></div></div>
      <div style="text-align:right"><b>${won(p.price * c.qty)}</b><br><button class="rm" data-rm="${i}">삭제</button></div>
    </div>`;
  }).join("");
  $("#cartFoot").innerHTML = `
    <div class="sum-row"><span>상품 금액</span><span>${won(subtotal())}</span></div>
    <div class="sum-row"><span>배송비</span><span>무료</span></div>
    <div class="sum-row total"><span>합계</span><span>${won(subtotal())}</span></div>
    <button class="btn block" id="toCheckout" style="margin-top:14px">주문하기</button>`;
  $("#toCheckout").onclick = startCheckout;
}
$("#cartBody").addEventListener("click", e => {
  const q = e.target.closest("[data-q]"), r = e.target.closest("[data-rm]");
  if (q) {
    const c = cart[q.dataset.i], p = findProduct(c.id);
    if (+q.dataset.q > 0 && qtyInCart(c.id) >= p.stock) { toast(`재고가 ${p.stock}개라 더 담을 수 없어요.`); return; }
    c.qty = Math.max(1, c.qty + +q.dataset.q); saveCart();
  }
  if (r) { cart.splice(r.dataset.rm, 1); saveCart(); }
});
$("#cartBtn").onclick = () => { renderCart(); open($("#cart")); };

/* ---------- 회원가입 · 로그인 (Supabase Auth) ---------- */
let afterLogin = null;
function openAuth(tab) { switchTab(tab); open($("#authModal")); }
function switchTab(tab) {
  $$("[data-tab]").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === tab));
  $("#loginForm").hidden = tab !== "login"; $("#signupForm").hidden = tab !== "signup";
  $("#loginErr").textContent = ""; $("#signupErr").textContent = "";
}
$(".tabs").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (b) switchTab(b.dataset.tab); });
async function loggedIn(msg) {
  await loadMe();
  closeAll(true); renderAll(); toast(msg());
  if (afterLogin) { const fn = afterLogin; afterLogin = null; fn(); }
}
// 회원가입: 계정은 auth.users 에, 이름 · 연락처는 options.data 로 보내면 DB 가 shop_profiles 에 넣습니다
$("#signupForm").onsubmit = async e => {
  e.preventDefault();
  const f = e.target, err = $("#signupErr"), btn = f.querySelector("button.btn");
  const name = f.name.value.trim(), email = f.email.value.trim().toLowerCase(), phone = f.phone.value.trim();
  if (!name) return (err.textContent = "이름을 입력해 주세요.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return (err.textContent = "이메일 형식을 확인해 주세요.");
  if (f.pw.value.length < 6) return (err.textContent = "비밀번호는 6자 이상이어야 해요.");
  if (f.pw.value !== f.pw2.value) return (err.textContent = "비밀번호 확인이 일치하지 않아요.");
  if (!/^01[0-9]-?\d{3,4}-?\d{4}$/.test(phone)) return (err.textContent = "휴대폰 번호를 확인해 주세요.");
  if (!f.agree.checked) return (err.textContent = "필수 약관에 동의해 주세요.");
  btn.disabled = true; btn.textContent = "가입하는 중…";
  const { data, error } = await db.auth.signUp({ email, password: f.pw.value, options: { data: { name, phone } } });
  btn.disabled = false; btn.textContent = "가입하고 3,000P 받기";
  if (error) return (err.textContent = errorText(error));
  if (!data.session) return (err.textContent = "가입은 됐지만 로그인이 안 됐어요. Supabase 에서 Confirm email 을 꺼 주세요.");
  f.reset();
  loggedIn(() => `${me ? me.name : name}님, 가입을 환영해요! ${pts(me ? me.points : 3000)}가 적립됐어요.`);
};
$("#loginForm").onsubmit = async e => {
  e.preventDefault();
  const f = e.target, btn = f.querySelector("button");
  btn.disabled = true;
  const { error } = await db.auth.signInWithPassword({ email: f.email.value.trim().toLowerCase(), password: f.pw.value });
  btn.disabled = false;
  if (error) return ($("#loginErr").textContent = errorText(error));
  f.reset();
  loggedIn(() => `${me ? me.name : ""}님, 다시 오셨네요.`);
};

/* ---------- 마이페이지 : 이름 · 등급 · 포인트 (shop_profiles) + 주문 내역 ---------- */
async function openMy() {
  const g = myGrade();
  $("#myBody").innerHTML = `<h2>${esc(me.name)}님</h2><p class="hint">불러오는 중…</p>`;
  open($("#myModal"));
  // 내 주문: SELECT * FROM shop_orders (+ shop_order_items) — 보안 규칙이 내 주문만 보여 줍니다
  const { data: orders, error } = await db.from("shop_orders").select("*, shop_order_items(*)").order("id", { ascending: false });
  if (error) console.error("주문 읽기 실패:", error.message);
  const list = orders || [];
  $("#myBody").innerHTML = `
    <h2>${esc(me.name)}님</h2>
    <p style="margin:0"><span class="tier-chip" style="background:${g.color}">${g.name}</span> 결제 금액의 ${g.rate}% 적립</p>
    <div class="box">
      <div class="sum-row"><span>이름</span><b>${esc(me.name)}</b></div>
      <div class="sum-row"><span>이메일</span><span>${esc(me.email || "")}</span></div>
      <div class="sum-row"><span>등급</span><span>${g.name} (${esc(me.grade || "WELCOME")})</span></div>
      <div class="sum-row"><span>보유 포인트</span><b>${pts(me.points)}</b></div>
    </div>
    <b>주문 내역 (${list.length}건)</b>
    <div class="mini-list">${list.length ? list.map(o => `
      <div class="order-card"><div class="top"><span>${dateOf(o.created_at)} · 주문번호 ${o.id}${o.status ? ` · ${esc(o.status)}` : ""}</span><b>${won(o.total)}</b></div>
        <div class="items">${(o.shop_order_items || []).map(i => `${esc(findProduct(i.product_id)?.name || "상품 " + i.product_id)} ${i.qty}개`).join(", ")}</div></div>`).join("")
      : `<p class="hint">${error ? "주문 내역을 불러오지 못했어요." : "아직 주문이 없어요."}</p>`}</div>
    <button class="btn ghost block" id="logout" style="margin-top:20px">로그아웃</button>`;
  $("#logout").onclick = logout;
}

/* ---------- 체험 결제 → shop_orders + shop_order_items 에 저장 ---------- */
function startCheckout() {
  if (!cart.length) return;
  if (!me) { afterLogin = startCheckout; openAuth("login"); toast("주문하려면 로그인해 주세요."); return; }   // ① 로그인 확인
  const short = cart.find(c => qtyInCart(c.id) > findProduct(c.id).stock);
  if (short) { toast(`재고가 부족해요: ${findProduct(short.id).name}`); renderCart(); open($("#cart")); return; }
  const g = myGrade(), total = subtotal();
  $("#checkoutBody").innerHTML = `
    <h2>주문/결제</h2>
    <div class="box">${cart.map(c => { const p = findProduct(c.id); return `<div class="sum-row"><span>${esc(p.name)} (${c.size}) × ${c.qty}</span><span>${won(p.price * c.qty)}</span></div>`; }).join("")}</div>
    <label class="f">받는 분<input id="coName" value="${esc(me.name)}" autocomplete="name"></label>
    <label class="f">배송 주소<input id="coAddr" placeholder="도로명 주소와 상세 주소" autocomplete="street-address"></label>
    <b style="font-size:14px">결제 수단</b>
    <div class="pay-methods">
      <label><input type="radio" name="pay" value="신용카드" checked>신용카드</label>
      <label><input type="radio" name="pay" value="계좌이체">계좌이체</label>
      <label><input type="radio" name="pay" value="간편결제">간편결제</label>
    </div>
    <div class="box">
      <div class="sum-row"><span>상품 금액</span><span>${won(total)}</span></div>
      <div class="sum-row"><span>배송비</span><span>무료</span></div>
      <div class="sum-row total"><span>결제 금액</span><span>${won(total)}</span></div>
      <div class="sum-row" style="color:var(--green)"><span>${g.name} 등급 적립 예정 (${g.rate}%)</span><b>+${pts(Math.floor(total * g.rate / 100))}</b></div>
    </div>
    <p class="err" id="coErr"></p>
    <button class="btn block" id="payBtn">${won(total)} 체험 결제하기</button>
    <p class="hint" style="text-align:center;margin-top:10px">체험 결제입니다. 실제 금액이 청구되지 않아요.</p>`;
  $("#payBtn").onclick = () => {
    if (!$("#coName").value.trim() || $("#coAddr").value.trim().length < 5) return ($("#coErr").textContent = "받는 분과 배송 주소를 입력해 주세요.");
    placeOrder();
  };
  open($("#checkoutModal"));
}
async function placeOrder() {
  const btn = $("#payBtn"); btn.disabled = true; btn.textContent = "주문을 저장하고 있어요…";
  // 같은 상품은 (사이즈가 달라도) 수량을 합쳐 한 줄로 보냅니다
  const merged = {};
  cart.forEach(c => { merged[c.id] = (merged[c.id] || 0) + c.qty; });
  const items = Object.entries(merged).map(([id, qty]) => ({ product_id: +id, qty, unit_price: findProduct(+id).price }));
  const total = items.reduce((s, i) => s + i.unit_price * i.qty, 0);

  // ② shop_orders 에 { total } 한 줄 → 방금 만든 주문의 id 받기 (user_id · status 는 DB 가 넣습니다)
  const { data: order, error: e1 } = await db.from("shop_orders").insert({ total }).select("id").single();
  if (e1) { console.error("주문 저장 실패:", e1.message); return orderFail(e1); }

  // ③ 그 id 로 shop_order_items 에 상품마다 한 줄
  const { error: e2 } = await db.from("shop_order_items").insert(items.map(i => ({ order_id: order.id, ...i })));
  if (e2) { console.error("주문 상세 저장 실패:", e2.message); return orderFail(e2); }

  // ④ 성공하면 장바구니 비우기 → 표에서 상품(재고)과 내 정보(포인트 · 등급)를 다시 읽기
  cart = []; saveCart();
  await Promise.all([loadProducts(), loadMe()]);
  renderAll();
  $("#checkoutBody").innerHTML = `
    <div class="done-icon" aria-hidden="true">✓</div>
    <h2>주문이 완료됐어요</h2>
    <p>주문번호 <b>${order.id}</b></p>
    <div class="box">
      <div class="sum-row"><span>결제 금액</span><b>${won(total)}</b></div>
      <div class="sum-row"><span>담은 상품</span><span>${items.length}종 · ${items.reduce((s, i) => s + i.qty, 0)}개</span></div>
      <div class="sum-row"><span>현재 보유 포인트</span><span>${pts(me ? me.points : 0)}</span></div>
    </div>
    <p class="hint">주문 내역은 마이페이지에서 확인할 수 있어요.</p>
    <button class="btn green block" data-close>쇼핑 계속하기</button>`;
}
function orderFail(error) {
  $("#coErr").textContent = `주문을 저장하지 못했어요. (${errorText(error)})`;
  const btn = $("#payBtn"); btn.disabled = false; btn.textContent = "다시 결제하기";
}

/* ---------- 멤버십 표 ---------- */
function renderTiers() {
  const mine = me ? myGrade().code : null;
  $("#tiers").innerHTML = GRADES.map(g => `
    <div class="tier ${g.code === mine ? "mine" : ""}">
      <div class="bar" style="background:${g.color}"></div>
      <h3 style="color:${g.color}">${g.name}</h3>
      <div class="hint">${g.minTotal ? `누적 ${won(g.minTotal)} 이상` : "가입 즉시"}</div>
      <div class="rate">${g.rate}<small>% 적립</small></div>
      <ul>${g.perks.map(t => `<li>${t}</li>`).join("")}</ul>
    </div>`).join("");
}

function renderAll() { renderHeader(); renderCats(); renderGrid(); renderCart(); renderTiers(); }

/* ---------- 시작 : 표에서 상품과 내 정보를 읽어 화면을 그립니다 ---------- */
(async function start() {
  renderTiers();
  $("#grid").innerHTML = `<p class="empty empty-grid">상품을 불러오고 있어요…</p>`;
  await Promise.all([loadProducts(), loadMe()]);
  renderAll();
  db.auth.onAuthStateChange(async (event) => {
    if (event === "SIGNED_OUT") { me = null; renderAll(); }
  });
})();
