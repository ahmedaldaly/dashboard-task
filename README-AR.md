


- صفحة تسجيل دخول للمسؤول (admin).
- صفحة Dashboard بها:
  - جدول لعرض المنتجات مع بحث وفلترة وحالة لكل منتج.
  - زر لإضافة منتج جديد يفتح فورم في بوب‑أب (Modal).

المشروع معمول كتدريب على:

- React + TypeScript
- إدارة الحالة على مستوى السيرفر بـ/react-query
- التعامل مع الـ Forms عن طريق react-hook-form + Zod للتحقق من البيانات (Validation)
- تصميم الواجهة  Tailwind 

---

## التقنيات المستخدمة
 Vite لتشغيل وبناء تطبيق React بسرعة.
 React 19 + TypeScript لبناء الواجهة مع typing قوي.
 React Router DOM للتنقل بين صفحات `/login` و`/dashboard`.
 tanstack/react-query لجلب وتخزين وتحديث بيانات المنتجات (queries & mutations).
 Zod + react-hook-form للتحقق من بيانات النماذج وعرض الأخطاء تحت الحقول.
Tailwind   tailwindcss/vite لتصميم الواجهة بسرعة بكلاسات جاهزة.
axios   for http req

---

## تشغيل المشروع


npm install
npm run dev

### بيانات تسجيل الدخول التجريبية

 Email `admin@test.com`
Password `123456`


## بنية الكود المهمة

### 1. المصادقة (Auth)

- `src/auth/auth.store.ts`
  - كلاس `AuthStore` يحفظ:
    - `accessToken`
    - `refreshToken`
    - `user`
  - دوال أساسية:
    - `login(email, password)`: تتحقق من بيانات ثابتة وتخزن البيانات في `localStorage`.
    - `getAccessToken()`: ترجع الـ access token.
    - `refreshToken()`: تنشئ access token جديد وهمي.
    - `logout()`: تمسح البيانات وتحوّل المستخدم إلى `/login`.
  - يتم إنشاء instance وحيد:
    - `export const authStore = new AuthStore();`

- `src/auth/RequireRole.tsx`
  - كومبوننت يلف الصفحات المحمية ويتأكد من:
    - وجود `authStore.user`.
    - أن دور المستخدم موجود في مصفوفة `allowed`.

- `src/api/axios.ts`
  - تعريف `api = axios.create({ baseURL: "/api" })`.
  - **Request interceptor** يضيف `Authorization: Bearer <token>` لو فيه توكن.
  - **Response interceptor**:
    - لو الرد 401، يحاول ينادي `authStore.refreshToken()` ويعيد الطلب.
    - لو الفشل مستمر ينادي `authStore.logout()`.

### 2. المنتجات (Products)

- `src/products/products.data.ts`
  - تعريف نوع المنتج:
    ```ts
    export type ProductStatus = "active" | "disabled";

    export interface Product {
      id: string;
      name: string;
      slug: string;
      category: string;
      base_price: number;
      final_price: number;
      status: ProductStatus;
      updated_at: string;
    }
    ```
  - مصفوفة `mockProducts` لتوليد بيانات تجريبية.

- `src/products/products.api.ts`
  - `getProducts(params)`: يرجع `{ count, results }` مع دعم:
    - البحث بـ `search` على `name`.
    - الفلترة بـ `status`.
    - الـ Pagination بـ `page` و`pageSize`.
  - `toggleStatus(id)`: يغيّر حالة المنتج بين `active` و`disabled` في `mockProducts`.
  - `createProduct(product)`: ينشئ منتج جديد بقيم محسوبة (`final_price`, `slug`, ...).
  - `updateProduct(id, product)`: يحدّث منتج موجود.

- `src/products/products.queries.ts`
  - `useProducts(params)`: هوك يستعمل `useQuery` لجلب المنتجات.
  - `useToggleStatus()`: هوك يستعمل `useMutation` لتبديل حالة المنتج + تحديث الكاش.
  - `useCreateProduct()`: mutation لإنشاء منتج جديد.
  - `useUpdateProduct()`: mutation لتحديث منتج.

- `src/products/ProductsTable.tsx`
  - يعرض جدول المنتجات داخل كارد:
    - حقل بحث (search).
    - فلتر حسب الحالة (All / Active / Disabled).
    - جدول بصفوف فيها:
      - اسم المنتج.
      - التصنيف (category).
      - السعر الأساسي (base_price).
      - حالة المنتج كبادج (Active/Disabled).
      - زر لتغيير الحالة (Toggle status).
    - Pagination في أسفل الكارد.
  - لو البحث لم يطابق أي منتج:
    - تظهر رسالة **داخل الجدول**: `No products found for this search.` بدل إخفاء الجدول بالكامل.

- `src/products/ProductForm.tsx`
  - فورم إضافة/تعديل منتج، يظهر حاليًا في **بوب‑أب (Modal)** في منتصف الشاشة.
  - يستخدم:
    - `react-hook-form` + `zodResolver(schema)`.
    - `schema` يتحقق من:
      - `name`: لا يقل عن 3 حروف.
      - `slug`: مطلوب.
      - `category`: مطلوبة (من select).
      - `base_price`: رقم أكبر من 0.
      - `status`: `active` أو `disabled`.
  - الحقول:
    - Name (input)
    - Slug (input)
    - Category (select: Topup / Subscription)
    - Base price (input رقم)
    - Status (select: active / disabled)
  - الأخطاء تظهر تحت كل حقل باللون الأحمر.

---

## مسار الصفحات (Routing)

- `src/app/App.tsx`
  - لو المستخدم **غير مسجّل دخول** (`!authStore.user`):
    - يعرض فقط:
      - `/login` → صفحة تسجيل الدخول.
      - أي مسار آخر يتحوّل إلى `/login`.
  - لو المستخدم **مسجّل دخول**:
    - `/login` موجود لكن يمكن تجاهله.
    - `/dashboard` هو الصفحة الرئيسية:
      - محمية بـ `RequireRole` للسماح للأدوار: `admin`, `manager`, `viewer`.
      - تعرض:
        - عنوان **Dashboard**.
        - زر `Add Product` لفتح الفورم كبوب‑أب.
        - جدول المنتجات `ProductsTable`.
      - أي مسار آخر يتحوّل إلى `/dashboard`.

---

## ملاحظات عامة

- المشروع كله يعمل على بيانات Mock فقط (لا يوجد API حقيقي)، مناسب للعرض أو التدريب.
- يمكن استبدال `products.api.ts` لاحقًا بنداءات حقيقية لـ API بدون تغيير كبير في باقي الكود، لأن الوصول للبيانات محصور في `products.api.ts` + `products.queries.ts`.
- تصميم الواجهة قابل للتعديل بسهولة عبر كلاسّات Tailwind في ملفات الـ TSX.
