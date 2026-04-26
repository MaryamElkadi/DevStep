"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Lock, Save, DollarSign } from "lucide-react";

export default function SettingsTab({ showNotification }) {
  const [settings, setSettings] = useState({ price: 100, password: "" });
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("devstep_settings") || '{"price": 100, "password": "admin123"}');
    setSettings({ ...stored, password: "" }); // Don't show current password
  }, []);

  const handleSavePrice = (e) => {
    e.preventDefault();
    const current = JSON.parse(localStorage.getItem("devstep_settings") || '{"price": 100, "password": "admin123"}');
    current.price = Number(settings.price);
    localStorage.setItem("devstep_settings", JSON.stringify(current));
    showNotification("تم تحديث السعر الافتراضي للحصة");
  };

  const handleSavePassword = (e) => {
    e.preventDefault();
    if(newPassword.length < 4) {
      alert("كلمة المرور يجب أن تكون 4 أحرف على الأقل");
      return;
    }
    const current = JSON.parse(localStorage.getItem("devstep_settings") || '{"price": 100, "password": "admin123"}');
    current.password = newPassword;
    localStorage.setItem("devstep_settings", JSON.stringify(current));
    setNewPassword("");
    showNotification("تم تحديث كلمة المرور بنجاح");
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl space-y-8">
      
      {/* Price Setting */}
      <div className="bg-white dark:bg-gray-900 rounded-3xl p-8 border border-gray-100 dark:border-gray-800 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/50 rounded-2xl flex items-center justify-center">
            <DollarSign className="text-purple-600 dark:text-purple-400 w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold">التسعير المالي</h3>
            <p className="text-gray-500 text-sm">حدد سعر الحصة الافتراضي لحساب التقارير المالية</p>
          </div>
        </div>

        <form onSubmit={handleSavePrice} className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-sm font-semibold mb-2">السعر (بالجنيه المصري)</label>
            <input 
              type="number"
              min="0"
              required
              value={settings.price}
              onChange={(e) => setSettings({...settings, price: e.target.value})}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-purple-500 dark:bg-gray-800 font-mono"
            />
          </div>
          <button type="submit" className="px-6 py-3 bg-gray-900 hover:bg-gray-800 dark:bg-white dark:text-gray-900 dark:hover:bg-gray-200 text-white rounded-xl font-bold flex items-center gap-2 transition">
            <Save className="w-4 h-4" /> حفظ
          </button>
        </form>
      </div>

      {/* Security Setting */}
      <div className="bg-white dark:bg-gray-900 rounded-3xl p-8 border border-gray-100 dark:border-gray-800 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-pink-100 dark:bg-pink-900/50 rounded-2xl flex items-center justify-center">
            <Lock className="text-pink-600 dark:text-pink-400 w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold">كلمة مرور الإدارة</h3>
            <p className="text-gray-500 text-sm">قم بتغيير كلمة المرور الخاصة بالدخول للوحة التحكم</p>
          </div>
        </div>

        <form onSubmit={handleSavePassword} className="space-y-4 max-w-md">
          <div>
            <label className="block text-sm font-semibold mb-2">كلمة المرور الجديدة</label>
            <input 
              type="text"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="اكتب كلمة المرور..."
              className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-pink-500 dark:bg-gray-800 font-mono"
              dir="ltr"
            />
          </div>
          <button type="submit" className="px-6 py-3 bg-pink-600 hover:bg-pink-700 text-white rounded-xl font-bold flex items-center gap-2 transition w-full justify-center">
            تحديث كلمة المرور
          </button>
        </form>
      </div>
    </motion.div>
  );
}
