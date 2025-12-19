import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Login } from "../pages/LogIn";
import { ProductsTable } from "../products/ProductsTable";
import { RequireRole } from "../auth/RequireRole";
import { ProductForm } from "../products/ProductForm";
import { authStore } from "../auth/auth.store";

export default function App() {
  const [showForm, setShowForm] = useState(false);

  // إذا لم يكن المستخدم مسجلاً الدخول، اعرض مسارات خاصة بالـ Login فقط
  if (!authStore.user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }

  // بعد تسجيل الدخول، اعرض لوحة التحكم والمسارات المحمية
  return (
    <div className="p-4">
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <RequireRole allowed={["admin", "manager", "viewer"]}>
              <div>
                <h1 className="text-2xl mb-4">Dashboard</h1>
                <button
                  onClick={() => setShowForm(true)}
                  className="mb-4 bg-blue-500 text-white px-4 py-2 rounded"
                >
                  Add Product
                </button>
                {showForm && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40">
                    <ProductForm onClose={() => setShowForm(false)} />
                  </div>
                )}
                <ProductsTable />
              </div>
            </RequireRole>
          }
        />
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </div>
  );
}
