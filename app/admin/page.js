"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, FileText, Settings, ArrowRight, BellRing, BookOpen, Lock, Key, UserCheck } from "lucide-react";
import Link from "next/link";
import AttendanceTab from "./components/AttendanceTab";
import TeachersTab from "./components/TeachersTab";
import ReportsTab from "./components/ReportsTab";
import SettingsTab from "./components/SettingsTab";
import AlertsTab from "./components/AlertsTab";
import CategoriesTab from "./components/CategoriesTab";

export default function AdminDashboard() {
  const [notification, setNotification] = useState("");
  
  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isClient, setIsClient] = useState(false);

  // Navigation State
  const [activeTab, setActiveTab] = useState("attendance"); // "attendance", "teachers", "reports", "settings"

  useEffect(() => {
    setIsClient(true);
    // Check auth from LocalStorage
    const authStatus = localStorage.getItem("devstep_admin_auth");
    if (authStatus === "true") {
      setIsLoggedIn(true);
    }
    
    // Set default settings if not exists
    if (!localStorage.getItem("devstep_settings")) {
      localStorage.setItem("devstep_settings", JSON.stringify({ price: 100, password: "admin123" }));
    }
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    const settings = JSON.parse(localStorage.getItem("devstep_settings") || '{"password": "admin123"}');
    
    if (passwordInput === settings.password) {
      setIsLoggedIn(true);
      localStorage.setItem("devstep_admin_auth", "true");
      setLoginError("");
    } else {
      setLoginError("كلمة المرور غير صحيحة");
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem("devstep_admin_auth");
  };

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 4000);
  };

  if (!isClient) return null; // Avoid hydration mismatch

  // -------------------------
  // LOGIN SCREEN RENDER
  // -------------------------
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 to-purple-100 dark:from-[#0f071a] dark:to-[#1a0b2e] font-[var(--font-cairo)] flex items-center justify-center p-4 relative overflow-hidden">
        <div className="absolute top-[10%] right-[10%] w-[30rem] h-[30rem] bg-purple-400/20 rounded-full blur-[100px] mix-blend-multiply dark:mix-blend-lighten pointer-events-none"></div>
        <div className="absolute bottom-[10%] left-[10%] w-[30rem] h-[30rem] bg-pink-400/20 rounded-full blur-[100px] mix-blend-multiply dark:mix-blend-lighten pointer-events-none"></div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl p-8 md:p-10 rounded-3xl shadow-2xl border border-white/40 dark:border-white/10 max-w-md w-full relative z-10"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-tr from-pink-500 to-purple-600 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg shadow-purple-500/30">
              <Lock className="text-white w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">تسجيل دخول الإدارة</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm">أدخل كلمة المرور للوصول إلى لوحة التحكم</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <div className="relative">
                <Key className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                <input 
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="كلمة المرور الافتراضية (admin123)"
                  className="w-full pr-12 pl-4 py-4 rounded-xl bg-gray-50/50 dark:bg-black/20 border border-gray-200 dark:border-white/10 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition dark:text-white text-left font-mono"
                  dir="ltr"
                />
              </div>
              {loginError && (
                <p className="text-red-500 text-sm mt-2 font-medium">{loginError}</p>
              )}
            </div>
            <button 
              type="submit"
              className="w-full py-4 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold text-lg shadow-lg hover:shadow-purple-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              دخول
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-gray-500 hidden md:block">
            <Link href="/" className="hover:text-purple-600 dark:hover:text-purple-400 hover:underline transition">
              ← العودة للصفحة الرئيسية
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // -------------------------
  // ADMIN DASHBOARD RENDER
  // -------------------------
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0f071a] font-[var(--font-cairo)] text-gray-900 dark:text-gray-100 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white dark:bg-gray-900 border-b md:border-b-0 md:border-l border-gray-200 dark:border-gray-800 flex flex-col md:h-screen md:sticky top-0 z-20">
        <div className="p-6 flex items-center justify-between md:justify-start gap-3">
          <div className="flex items-center gap-3">
            <BookOpen className="text-purple-600 dark:text-purple-400 w-8 h-8" />
            <h2 className="text-2xl font-bold gradient-text">DevStep</h2>
          </div>
          <button onClick={handleLogout} className="md:hidden text-gray-500 hover:text-red-500 text-sm font-bold">خروج</button>
        </div>
        <nav className="flex-1 px-4 py-2 md:py-4 flex flex-row md:flex-col gap-2 overflow-x-auto">
          {[
            { id: "attendance", label: "سجل الطلاب", icon: Users },
            { id: "categories", label: "إدارة الأقسام", icon: BookOpen },
            { id: "teachers", label: "المعلمون والمجموعات", icon: UserCheck },
            { id: "reports", label: "التقارير المالية", icon: FileText },
            { id: "alerts", label: "إشعارات طارئة", icon: BellRing },
            { id: "settings", label: "الإعدادات", icon: Settings },
          ].map((tab) => (
             <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition whitespace-nowrap ${
                  activeTab === tab.id 
                    ? "bg-purple-50 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 font-bold border border-purple-100 dark:border-purple-800" 
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5"
                }`}
              >
                <tab.icon className="w-5 h-5 flex-shrink-0" />
                <span>{tab.label}</span>
             </button>
          ))}
        </nav>
        <div className="p-4 mt-auto hidden md:block">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-3 mb-2 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition font-semibold"
          >
            تسجيل الخروج
          </button>
          <Link href="/" className="w-full flex items-center justify-center gap-2 py-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl text-gray-700 dark:text-gray-300 transition font-semibold">
             <ArrowRight className="w-4 h-4" />
             العودة للموقع
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 w-full overflow-x-hidden">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              {activeTab === "attendance" ? "إدارة الطلبة والمجموعات" : 
               activeTab === "categories" ? "إدارة الأقسام والكورسات" :
               activeTab === "teachers" ? "إدارة المعلمين والمجموعات" : 
               activeTab === "reports" ? "التقارير المالية والمبيعات" : 
               activeTab === "alerts" ? "مراسلة طوارئ" : "إعدادات المنصة"}
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
               {activeTab === "attendance" ? "تابع حضور طلاب المجموعات وقم بالتسجيل اليدوي لهم." : 
                activeTab === "categories" ? "أضف كورسات أو محاضرين من داخل كل قسم مباشرة لترتيب أسهل." :
                activeTab === "teachers" ? "أضف مجموعات وسعر كل يوم ومرحلة للمعلمين لتظهر بصفحة الهبوط." :
                activeTab === "reports" ? "تابع المبيعات مقسمة لكل مجموعة ومعلم بدقة." : 
                activeTab === "alerts" ? "أرسل رسائل تأجيل أو إلغاء جماعية لطلاب مجموعة معينة دفعة واحدة." : 
                "ضبط كلمة المرور وسعر الحصة الافتراضي للتقارير."}
            </p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => showNotification("لا توجد إشعارات جديدة حالياً")} className="p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm relative hover:bg-gray-50 dark:hover:bg-gray-700 transition">
              <BellRing className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-pink-500 rounded-full border-2 border-white dark:border-gray-800"></span>
            </button>
          </div>
        </header>

        {/* Notification Toast */}
        <AnimatePresence>
          {notification && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="mb-8 p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-900/50 text-green-800 dark:text-green-300 font-bold flex items-center gap-3 shadow-md border-r-4 border-r-green-500"
            >
              <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-800 flex items-center justify-center">
                <span className="text-green-600 dark:text-green-300">✓</span>
              </div>
              {notification}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tab Content */}
        {activeTab === "attendance" && <AttendanceTab showNotification={showNotification} />}
        {activeTab === "categories" && <CategoriesTab showNotification={showNotification} />}
        {activeTab === "teachers" && <TeachersTab showNotification={showNotification} />}
        {activeTab === "reports" && <ReportsTab />}
        {activeTab === "alerts" && <AlertsTab showNotification={showNotification} />}
        {activeTab === "settings" && <SettingsTab showNotification={showNotification} />}

      </main>
    </div>
  );
}
