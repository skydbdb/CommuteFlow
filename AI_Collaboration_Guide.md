# 📘 AI 협업을 통한 엔터프라이즈급 관리 시스템 구축 가이드

이 문서는 **"CommuteFlow"** 프로젝트에서 사용된 아키텍처 패턴을 기반으로, 대시보드와 다수의 관리 페이지가 포함된 웹 애플리케이션을 구축하기 위한 프롬프트 엔지니어링 가이드입니다.

## 🏗️ 아키텍처 개요
이 프로젝트 패턴의 핵심은 **"프론트엔드 환경 내에서 완벽하게 동작하는 가상 백엔드(Smart Mock API)"**를 구현하는 것입니다.

1.  **UI/UX**: React + TypeScript + Tailwind CSS (반응형 레이아웃)
2.  **Data Layer**: RDBMS 설계를 따르는 Mock Database & API (Foreign Key, Join, Aggregation 로직 포함)
3.  **State Management**: Context API를 이용한 전역 필터 상태 관리

---

## 🚀 단계별 구축 가이드 (Step-by-Step)

새로운 프로젝트(예: `InventorySystem`)를 시작할 때, 한 번에 모든 것을 요청하기보다 아래 순서대로 요청해야 결과물의 품질이 보장됩니다.

### 1️⃣ Phase 1: UI 스캐폴딩 & 라우팅
화면의 전체적인 틀과 페이지 구성을 먼저 잡습니다.

**🎯 목표:** 레이아웃(Sidebar, Header)과 빈 페이지들이 라우팅되는 껍데기 완성.

**💬 프롬프트 예시:**
```text
Act as a Senior Frontend Engineer.
Create a React application named "[프로젝트명]" using TypeScript and Tailwind CSS.

[Requirements]
1. **Structure**:
   - Use 'react-router-dom' for navigation.
   - Create a reusable 'Layout' component containing a Sidebar and Header.
   - Create the following pages:
     - [Dashboard]: Main overview page.
     - [Page A]: e.g., Product Management.
     - [Page B]: e.g., Order Management.
     - [Page C]: e.g., User Settings.
2. **Styling**: Use Tailwind CSS. Support Dark Mode.
3. **Icons**: Use Google Material Symbols.
4. **Output**: Provide the code for `index.html`, `App.tsx`, `Layout.tsx`, `Sidebar.tsx`, and the placeholder Page components.
```

---

### 2️⃣ Phase 2: 데이터베이스 설계 (DB Schema)
UI에 더미 데이터를 바로 넣지 말고, **데이터 관계**를 먼저 정의해야 대시보드와 관리 페이지가 연동됩니다.

**🎯 목표:** 테이블 간의 관계(ERD)와 스키마가 정의된 `integrated_db_design.md` 작성.

**💬 프롬프트 예시:**
```text
Act as a Database Architect.
We need to define the data structure for this application to ensure data consistency.

Please create a markdown file named `integrated_db_design.md` that includes:
1. **ERD**: A Mermaid diagram showing relationships between tables (e.g., Products, Orders, Customers).
2. **Schema**: MySQL DDL for creating these tables. Ensure Primary Keys and Foreign Keys are defined correctly.
3. **Sample Data**: INSERT queries with realistic mock data.
4. **Business Logic**:
   - Ensure that actions in [Page A] (e.g., New Order) affect the stats in [Dashboard].
   - Define the SQL queries needed for each page (JOINs, Group By, etc.).
```

---

### 3️⃣ Phase 3: 스마트 Mock API 구현 (The Core)
이 단계가 가장 중요합니다. 단순 배열 반환이 아닌, **DB 로직을 시뮬레이션하는 API**를 만듭니다.

**🎯 목표:** `mocks/data.ts` (테이블 데이터)와 `mocks/api.ts` (백엔드 로직) 구현.

**💬 프롬프트 예시:**
```text
Based on the `integrated_db_design.md` you just created, implement a "Smart" Mock API layer in TypeScript.

[Files to Create]
1. `mocks/data.ts`:
   - Export arrays representing the DB tables.
   - Use the sample data from Phase 2.
   - Strictly follow PK/FK relationships (e.g., `order.product_id` must exist in `products`).

2. `mocks/api.ts`:
   - Create a `MockApi` class simulating a backend server.
   - **DO NOT** return static arrays directly.
   - **Simulate JOINs**: When fetching orders, look up the product name from the `products` array using the ID.
   - **Simulate Aggregation**: For `getDashboardData`, dynamically calculate stats (e.g., Total Revenue) by reducing the `orders` array. Do not hardcode the stats.
   - **Simulate CRUD**: Implement create/update/delete methods that actually modify the arrays in `mocks/data.ts`.
   - Add a `delay` (e.g., 500ms) to mimic network latency.
```

---

### 4️⃣ Phase 4: 서비스 연결 및 기능 완성
UI와 Mock API를 연결하여 실제 작동하는 앱을 만듭니다.

**🎯 목표:** 조회, 검색, CRUD가 가능한 완성형 페이지.

**💬 프롬프트 예시:**
```text
Now, integrate the UI with the Mock API.

[Tasks]
1. **Service Layer**: Create `services/[pageName].ts` files. These should call methods from `mocks/api.ts`.
2. **Data Fetching**:
   - Update all pages to fetch data asynchronously using `useEffect`.
   - Show a "Loading..." spinner while fetching.
3. **Interactivity**:
   - Implement **Search/Filters**: Pass filter parameters (e.g., date range, keyword) to the API. The API should handle the filtering logic.
   - **CRUD Operations**:
     - "Create" button -> Open a Modal -> Call API `create` method -> Refresh List.
     - "Edit" button -> Open a Modal with data -> Call API `update` method -> Refresh List.
     - "Delete" button -> Confirm -> Call API `delete` method -> Refresh List.
4. **Real-time Updates**: Ensure that if I delete an item in [Page A], the charts in [Dashboard] update automatically (since they share the underlying data source).
```

---

### 5️⃣ Phase 5: 전역 상태 관리 (UX 고도화)
페이지를 이동해도 검색 조건이 유지되도록 만듭니다.

**🎯 목표:** `AppContext.tsx` 구현 및 적용.

**💬 프롬프트 예시:**
```text
To improve User Experience, implement Global State Management using React Context API.

[Requirements]
1. Create `context/AppContext.tsx`.
2. Define global states for:
   - Dashboard Date Range (Start/End date).
   - Search Filters for each management page (Keywords, Dropdown selections).
3. Wrap the App with `AppProvider`.
4. Update all pages to use `useAppContext` instead of local state for filters.
   - Goal: When navigating between pages, the user's filter selections must be preserved.
```

---

## ✅ 체크포인트 (Checklist)

작업 결과물을 검수할 때 다음 사항을 확인하세요.

*   [ ] **데이터 연동**: 관리 페이지에서 데이터를 삭제했을 때, 대시보드 그래프의 숫자가 즉시 변하는가?
*   [ ] **필터링**: 검색 조건을 변경했을 때 API 레벨(mocks/api.ts)에서 필터링이 수행되는가?
*   [ ] **상태 유지**: 대시보드에서 날짜를 변경하고 다른 페이지를 다녀왔을 때 날짜가 유지되는가?
*   [ ] **모달 UX**: `window.prompt` 대신 깔끔한 Modal UI가 사용되었는가?

이 가이드를 통해 **CommuteFlow**와 동일한 수준의 고품질 웹 애플리케이션을 언제든지 다시 구축할 수 있습니다.