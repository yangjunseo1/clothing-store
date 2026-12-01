# clothing-store

레드셀비지 : 한국기술교육대학교 경영데이터베이스 설계 및 실습

대학생을 위한 데님 & 캐주얼 의류 쇼핑몰 (청바지 · 후드티 · 셔츠 · 아우터)

## 파일 구성
- `index.html` 화면 구조
- `style.css` 디자인
- `script.js` 기능 · 데이터 (맨 위에 상품 · 분류 · 등급 배열)
- 사진: 첫 화면 4장과 상품 12장은 Unsplash 의 무료 사진 (Unsplash License)

## 기능
1. 회원가입 · 로그인 · 마이페이지 (등급, 포인트 내역, 주문 내역)
2. 상품 목록 · 검색 · 분류 필터 · 정렬 · 상품 상세 (사이즈, 재고)
3. 장바구니 (수량 바꾸기 · 삭제 · 합계, 재고만큼만 담기)
4. 체험 결제 (주문 내역만 남기기, 재고 차감)
5. 포인트 — 가입 3,000P, 등급 4단계 그린 1% · 실버 3% · 골드 5% · 레드 7% 적립

## 다음 주 DB 연결 준비
| 지금 있는 곳 | 옮길 표 |
|---|---|
| script.js 의 `PRODUCTS` | shop_products |
| script.js 의 `GRADES` | shop_profiles.grade |
| localStorage `rs_members` | shop_profiles |
| localStorage `rs_orders` | shop_orders · shop_order_items |
| localStorage `rs_stock` | shop_products.stock |
