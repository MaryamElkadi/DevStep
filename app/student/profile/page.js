"use client";

import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { BookOpen, Calendar, Clock, Star, Award, Settings, LogOut, ChevronRight, MessageCircle, UserCircle, Mail } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function StudentProfile() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("courses");

  useEffect(() => {
    if (!loading && (!user || user.role !== "student")) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading || !user) return null;

  const enrolledCourses = [
    { id: 1, name: "Mathematics for Science", teacher: "Prof. Ahmed Mahmoud", nextSession: "Sat 04:00 PM", progress: 75, color: "bg-indigo-500" },
    { id: 2, name: "English for Beginners", teacher: "Ms. Mona El-Sayed", nextSession: "Sun 05:00 PM", progress: 40, color: "bg-emerald-500" }
  ];

  const attendance = [
    { date: "2026-04-20", status: "Present", course: "Mathematics" },
    { date: "2026-04-18", status: "Present", course: "English" },
    { date: "2026-04-13", status: "Absent", course: "Mathematics" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 font-[var(--font-cairo)]">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-24 h-24 rounded-3xl bg-indigo-600 flex items-center justify-center text-white shadow-xl shadow-indigo-100 shrink-0">
              <UserCircle size={48} />
            </div>
            <div className="text-center md:text-right flex-1">
              <h1 className="text-3xl font-bold text-slate-900 mb-1">{user.name}</h1>
              <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-2">
                <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm font-bold border border-indigo-100 flex items-center gap-1">
                  <Award size={14} /> طالب متميز
                </span>
                <span className="text-slate-500 text-sm flex items-center gap-1">
                  <Mail size={14} /> {user.email}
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

      <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Col - Stats & Courses */}
        <div className="lg:col-span-2 space-y-8">
          {/* Tabs */}
          <div className="flex bg-white p-1 rounded-2xl shadow-sm border border-slate-100">
            <button 
              onClick={() => setActiveTab("courses")}
              className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all ${activeTab === "courses" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" : "text-slate-600 hover:bg-slate-50"}`}
            >
              دوراتي الحالية
            </button>
            <button 
              onClick={() => setActiveTab("history")}
              className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all ${activeTab === "history" ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200" : "text-slate-600 hover:bg-slate-50"}`}
            >
              سجل الحضور
            </button>
          </div>

          {activeTab === "courses" ? (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {enrolledCourses.map(course => (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={course.id} 
                    className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow group"
                  >
                    <div className={`w-12 h-12 ${course.color} rounded-2xl flex items-center justify-center text-white mb-4 group-hover:scale-110 transition-transform`}>
                      <BookOpen size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-1">{course.name}</h3>
                    <p className="text-slate-500 text-sm mb-4">المحاضر: {course.teacher}</p>
                    
                    <div className="space-y-4">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-600 flex items-center gap-1 font-medium">
                          <Clock size={14} /> الموعد القادم:
                        </span>
                        <span className="text-indigo-600 font-bold">{course.nextSession}</span>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs font-bold text-slate-500">
                          <span>تقدمك في المنهج</span>
                          <span>{course.progress}%</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div className={`h-full ${course.color}`} style={{ width: `${course.progress}%` }} />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
             </div>
          ) : (
             <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden">
               <table className="w-full text-right">
                 <thead>
                   <tr className="bg-slate-50 text-slate-500 text-sm">
                     <th className="px-6 py-4 font-bold">المادة</th>
                     <th className="px-6 py-4 font-bold">التاريخ</th>
                     <th className="px-6 py-4 font-bold">الحالة</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100">
                   {attendance.map((record, i) => (
                     <tr key={i} className="hover:bg-slate-50 transition-colors">
                       <td className="px-6 py-4 font-bold text-slate-900">{record.course}</td>
                       <td className="px-6 py-4 text-slate-600 text-sm">{record.date}</td>
                       <td className="px-6 py-4">
                         <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                           record.status === "Present" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                         }`}>
                           {record.status === "Present" ? "حاضر" : "غائب"}
                         </span>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
          )}
        </div>

        {/* Right Col - Profile Sidebar */}
        <div className="space-y-8">
           <div className="bg-indigo-600 rounded-3xl p-8 text-white shadow-xl shadow-indigo-200">
             <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
               <Star size={20} className="fill-white" /> تحديات الأسبوع
             </h3>
             <p className="text-indigo-100 text-sm leading-relaxed mb-6">
               أكمل 3 دروس هذا الأسبوع لتحصل على شارة "الطالب المجتهد"!
             </p>
             <button className="w-full py-3 bg-white text-indigo-600 rounded-xl font-bold hover:bg-indigo-50 transition">
               عرض التحديات
             </button>
           </div>

           <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
              <h3 className="text-xl font-bold text-slate-900 mb-6">تواصل مع الإدارة</h3>
              <div className="space-y-4">
                <a href="#" className="flex items-center gap-4 p-3 rounded-2xl hover:bg-slate-50 transition border border-transparent hover:border-slate-100 group">
                  <div className="w-10 h-10 bg-green-100 text-green-600 rounded-xl flex items-center justify-center">
                    <MessageCircle size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">سؤال سريع</p>
                    <p className="text-xs text-slate-500">واتساب 24/7</p>
                  </div>
                </a>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
}


