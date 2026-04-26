"use client";

import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { BookOpen, Users, DollarSign, Star, TrendingUp, LogOut, ChevronRight, PieChart, PlusCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function TeacherProfile() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("groups");

  useEffect(() => {
    if (!loading && (!user || user.role !== "teacher")) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading || !user) return null;

  const myGroups = [
    { id: 101, grade: "1st Secondary", name: "High Achievers", students: 24, time: "Sat 04:00 PM", revenue: 3600 },
    { id: 102, grade: "3rd Secondary", name: "Final Revision", students: 15, time: "Wed 08:00 PM", revenue: 3750 }
  ];

  const stats = [
    { label: "Total Students", value: "39", icon: Users, color: "bg-blue-50 text-blue-600" },
    { label: "Monthly Revenue", value: "7,350 EGP", icon: DollarSign, color: "bg-green-50 text-green-600" },
    { label: "Average Rating", value: "4.9", icon: Star, color: "bg-amber-50 text-amber-600" },
    { label: "Attendance Rate", value: "94%", icon: TrendingUp, color: "bg-purple-50 text-purple-600" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-[var(--font-cairo)]">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-24 h-24 rounded-3xl bg-emerald-600 flex items-center justify-center text-white shadow-xl shadow-emerald-100 shrink-0">
               <BookOpen size={48} />
            </div>
            <div className="text-center md:text-right flex-1">
              <h1 className="text-3xl font-bold text-slate-900 mb-1">{user.name}</h1>
              <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-2">
                <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-sm font-bold border border-emerald-100">
                   معلم أول رياضيات
                </span>
                <span className="text-slate-500 text-sm flex items-center gap-1">
                   {user.email}
                </span>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={logout} className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition">
                <LogOut size={24} />
              </button>
              <Link href="/" className="px-6 py-2.5 bg-slate-900 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-slate-800 transition">
                الرئيسية <ChevronRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm"
            >
              <div className={`w-10 h-10 ${stat.color} rounded-xl flex items-center justify-center mb-4`}>
                <stat.icon size={20} />
              </div>
              <p className="text-slate-500 text-sm font-medium">{stat.label}</p>
              <h4 className="text-2xl font-bold text-slate-900">{stat.value}</h4>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
               <h3 className="text-xl font-bold text-slate-900">مجموعاتي النشطة</h3>
               <button className="flex items-center gap-2 text-emerald-600 font-bold hover:bg-emerald-50 px-4 py-2 rounded-xl transition">
                 <PlusCircle size={18} /> إضافة مجموعة
               </button>
            </div>

            <div className="grid grid-cols-1 gap-6">
               {myGroups.map(group => (
                 <motion.div 
                   key={group.id}
                   whileHover={{ y: -2 }}
                   className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center gap-6"
                 >
                   <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-emerald-500 transition-colors">
                     <Users size={32} />
                   </div>
                   <div className="flex-1">
                     <div className="flex items-center gap-2 mb-1">
                       <h4 className="text-xl font-bold text-slate-900">{group.name}</h4>
                       <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">{group.grade}</span>
                     </div>
                     <p className="text-slate-500 text-sm">مواعيد المحاضرة: {group.time}</p>
                   </div>
                   <div className="flex items-center gap-8 text-center md:border-r md:pr-8 border-slate-100">
                     <div>
                       <p className="text-xs text-slate-400 mb-1">الطلاب</p>
                       <p className="text-lg font-bold text-slate-900">{group.students}</p>
                     </div>
                     <div>
                       <p className="text-xs text-slate-400 mb-1">الإيرادات</p>
                       <p className="text-lg font-bold text-emerald-600">{group.revenue} EGP</p>
                     </div>
                   </div>
                   <button className="px-5 py-2 bg-slate-50 text-slate-600 hover:bg-slate-100 rounded-xl font-bold transition">
                     التفاصيل
                   </button>
                 </motion.div>
               ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm font-bold text-center">
               <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <PieChart size={40} />
               </div>
               <h3 className="text-xl text-slate-900 mb-2">التقارير المالية</h3>
               <p className="text-slate-500 text-sm font-medium mb-6">تتبع أداء جميع المجموعات والطلاب في مكان واحد</p>
               <button className="w-full py-3 bg-emerald-600 text-white rounded-xl shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition">
                 عرض التقارير
               </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
