"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DollarSign, Tremor, TrendingUp, Wallet } from "lucide-react";

export default function ReportsTab() {
  const [allBookings, setAllBookings] = useState([]);
  const [stats, setStats] = useState({ totalRevenue: 0, collectedRevenue: 0, teacherSales: [] });
  const [globalPrice, setGlobalPrice] = useState(100);
  
  // Date filtering
  const [availableDates, setAvailableDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState("all");

  useEffect(() => {
    // Load global settings
    const settings = JSON.parse(localStorage.getItem("devstep_settings") || '{"price": 100}');
    setGlobalPrice(settings.price);

    // Load bookings
    const storedBookings = localStorage.getItem("devstep_bookings");
    const bookings = storedBookings ? JSON.parse(storedBookings) : [];
    setAllBookings(bookings);
    
    // Extract unique dates from bookings for filter dropdown
    const dates = [...new Set(bookings.map(b => b.date).filter(Boolean))];
    setAvailableDates(dates);
  }, []);

  useEffect(() => {
    let total = 0;
    let collected = 0;
    let tSales = {};

    const filteredBookings = selectedDate === "all" 
       ? allBookings 
       : allBookings.filter(b => b.date === selectedDate);

    filteredBookings.forEach(b => {
      // Find group price, fallback to teacher price, fallback to global price
      const tPrice = b.group?.price ? Number(b.group.price) : (b.teacher?.price ? Number(b.teacher.price) : Number(globalPrice));
      const tName = b.teacher?.name || "معلم غير معروف";

      total += tPrice;
      if (b.status === "Present") {
        collected += tPrice;
      }
      
      if (!tSales[tName]) tSales[tName] = { name: tName, total: 0, collected: 0, count: 0 };
      
      tSales[tName].total += tPrice;
      tSales[tName].count += 1;
      if (b.status === "Present") {
        tSales[tName].collected += tPrice;
      }
    });

    setStats({
      totalRevenue: total,
      collectedRevenue: collected,
      teacherSales: Object.values(tSales)
    });

  }, [allBookings, selectedDate, globalPrice]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-md gap-4">
        <div>
          <h2 className="text-2xl font-bold mb-1">التقارير المالية</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">استعرض مبيعات الكورسات مقسمة بنطاق زمني.</p>
        </div>
        <div className="flex items-center gap-3">
          <label className="font-bold text-sm text-gray-700 dark:text-gray-300">تصفية بالتاريخ:</label>
          <select 
            value={selectedDate} 
            onChange={(e) => setSelectedDate(e.target.value)} 
            className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-purple-500 dark:bg-gray-800 text-sm font-mono min-w-[200px]"
          >
            <option value="all">الكل (جميع الأيام)</option>
            {availableDates.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-3xl p-8 text-white shadow-lg relative overflow-hidden group">
          <TrendingUp className="absolute left-[-20px] bottom-[-20px] w-32 h-32 opacity-10 group-hover:scale-110 transition-transform" />
          <h3 className="text-purple-100 font-medium mb-1 text-lg">الإيرادات المتوقعة (إجمالي الحجوزات)</h3>
          <p className="text-4xl font-bold font-mono" dir="ltr">{stats.totalRevenue.toLocaleString()} <span className="text-xl">EGP</span></p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-3xl p-8 text-white shadow-lg relative overflow-hidden group">
           <Wallet className="absolute left-[-20px] bottom-[-20px] w-32 h-32 opacity-10 group-hover:scale-110 transition-transform" />
          <h3 className="text-green-100 font-medium mb-1 text-lg">الإيرادات المحصلة (الحاضرين فقط)</h3>
          <p className="text-4xl font-bold font-mono" dir="ltr">{stats.collectedRevenue.toLocaleString()} <span className="text-xl">EGP</span></p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm">
        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-purple-600" /> مبيعات كل معلم (حسب تسعيرته)
        </h3>
        
        {stats.teacherSales.length === 0 ? (
           <div className="text-center py-10 text-gray-500">لا توجد بيانات حالية لعرض المبيعات</div>
        ) : (
          <div className="space-y-4">
            {stats.teacherSales.map((ts, idx) => (
              <div key={idx} className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800">
                <div className="mb-4 md:mb-0">
                  <h4 className="font-bold text-lg">{ts.name}</h4>
                  <p className="text-sm text-gray-500">إجمالي {ts.count} حجز</p>
                </div>
                <div className="flex items-center gap-6 text-left" dir="ltr">
                  <div>
                     <p className="text-xs text-gray-400 mb-1">المتوقع</p>
                     <p className="font-mono font-bold text-gray-600 dark:text-gray-300">{ts.total.toLocaleString()} EGP</p>
                  </div>
                  <div className="w-px h-8 bg-gray-200 dark:bg-gray-700"></div>
                  <div>
                     <p className="text-xs text-green-500 mb-1">المُحصل</p>
                     <p className="font-mono font-bold text-green-600 dark:text-green-400">{ts.collected.toLocaleString()} EGP</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
