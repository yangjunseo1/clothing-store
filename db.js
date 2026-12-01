/* =====================================================================
   레드셀비지 — Supabase 연결 (db.js)
   아래 두 줄에 메모장에 적어 둔 값을 넣으세요.
   ① Project URL      : https://로 시작하고 .supabase.co 로 끝나는 주소
   ② Publishable key  : sb_publishable_ 로 시작하는 공개 키
   ※ Secret key(sb_secret_...)는 절대 넣지 않습니다.
   ===================================================================== */
const SUPABASE_URL = "https://poxfsszdjqavvlfbbdlo.supabase.co/rest/v1/";
const SUPABASE_KEY = "sb_publishable_Ij_ISbBnCdti7daB2tfXMg_aqexzvlZ";

// 연결 변수 이름은 db
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// 쇼핑몰이 열리면 콘솔(F12 → Console)에 연결 결과를 찍습니다
(async function checkConnection() {
  const { count, error } = await db.from("shop_products").select("*", { count: "exact", head: true });
  if (error) console.error("연결 실패:", error.message);
  else console.log(`연결 성공: 상품 ${count}개`);
})();
