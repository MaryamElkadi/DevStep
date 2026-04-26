"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, UserCircle, Calendar, Star, CheckCircle2, ChevronDown, ArrowLeft, Clock, DollarSign, Award, Grid, Cpu, Globe, MessageCircle, Mail } from "lucide-react";
import Link from "next/link";
import { useAuth } from "./context/AuthContext";

const INITIAL_TEACHERS = [
// ... existing INITIAL_TEACHERS ...
  { 
    id: 1, 
    name: "أ. أحمد محمود", 
    subject: "الرياضيات", 
    rating: 4.9, 
    image: "https://i.pravatar.cc/150?img=11", 
    category: "school",
    isFeatured: true,
    groups: [
      { id: 101, grade: "الأول الثانوي", time: "السبت 04:00 عصراً", price: 150 },
      { id: 102, grade: "الثالث الثانوي", time: "الأربعاء 08:00 مساءً", price: 250 }
    ]
  },
  { 
    id: 2, 
    name: "أ. منى السيد", 
    subject: "English For Beginners", 
    rating: 4.8, 
    image: "https://i.pravatar.cc/150?img=5", 
    category: "english",
    isFeatured: false,
    groups: [
      { id: 201, grade: "Level 1", time: "الأحد 05:00 مساءً", price: 200 }
    ]
  },
  { 
    id: 3, 
    name: "م. خالد حسن", 
    subject: "Full-Stack Web", 
    rating: 5.0, 
    image: "https://i.pravatar.cc/150?img=12", 
    category: "tech",
    isFeatured: true,
    groups: [
      { id: 301, grade: "Frontend Track", time: "الجمعة 02:00 ظهراً", price: 400 }
    ]
  }
];

const INITIAL_CATEGORIES = [
  { id: "english", label: "English Courses", icon: "Globe", color: "text-blue-500", bg: "bg-blue-50 dark:bg-dark-900/20", border: "border-blue-200" },
  { id: "tech", label: "Technology Courses", icon: "Cpu", color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-900/20", border: "border-purple-200" },
  { id: "school", label: "مواد تعليمية ودراسية", icon: "BookOpen", color: "text-pink-500", bg: "bg-pink-50 dark:bg-pink-900/20", border: "border-pink-200" }
];

export default function LandingPage() {
  const { user, logout } = useAuth();
  const [categories, setCategories] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ studentName: "", parentPhone: "", groupId: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  // Filter state
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    const stored = localStorage.getItem("devstep_teachers");
    if (stored) {
      setTeachers(JSON.parse(stored));
    } else {
      setTeachers(INITIAL_TEACHERS);
    }
    const storedCats = localStorage.getItem("devstep_categories");
    if (storedCats) {
      setCategories(JSON.parse(storedCats));
    } else {
      setCategories(INITIAL_CATEGORIES);
    }
  }, []);

  const handleBook = (teacher) => {
    setSelectedTeacher(teacher);
    setFormData({ studentName: "", parentPhone: "", groupId: teacher.groups && teacher.groups.length > 0 ? teacher.groups[0].id : "" });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTeacher(null);
    setSuccessMsg(false);
    setFormData({ studentName: "", parentPhone: "", groupId: "" });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if(!formData.groupId) {
      alert("الرجاء اختيار المجموعة/الميعاد");
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const selectedGroup = selectedTeacher.groups.find(g => g.id.toString() === formData.groupId.toString());
      
      const currentBookings = JSON.parse(localStorage.getItem('devstep_bookings') || '[]');
      currentBookings.push({
        id: Date.now(),
        studentName: formData.studentName,
        parentPhone: formData.parentPhone,
        teacher: { ...selectedTeacher, groups: [] }, // flatten
        group: selectedGroup,
        status: "Absent",
        date: new Date().toLocaleDateString('ar-EG')
      });
      localStorage.setItem('devstep_bookings', JSON.stringify(currentBookings));

      setIsSubmitting(false);
      setSuccessMsg(true);
      setTimeout(() => {
        handleCloseModal();
      }, 2000);
    }, 1000);
  };

  const getTeacherGradesSummary = (teacher) => {
     if(!teacher.groups || teacher.groups.length === 0) return "متاح قريباً";
     const grades = [...new Set(teacher.groups.map(g => g.grade))];
     return grades.length > 1 ? "مراحل متعددة" : grades[0];
  };
  const getTeacherPriceSummary = (teacher) => {
     if(!teacher.groups || teacher.groups.length === 0) return "---";
     const prices = teacher.groups.map(g => Number(g.price));
     const minPrice = Math.min(...prices);
     const maxPrice = Math.max(...prices);
     return minPrice === maxPrice ? `${minPrice} EGP` : `${minPrice} - ${maxPrice} EGP`;
  };

  const featuredTeachers = teachers.filter(t => t.isFeatured);
  const filteredCategoryTeachers = activeCategory === "all" ? teachers : teachers.filter(t => t.category === activeCategory);

  const TeacherCard = ({ teacher, isFeaturedStyle }) => (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className={`glass rounded-3xl p-6 flex flex-col items-center text-center group hover:-translate-y-2 hover:shadow-2xl hover:shadow-purple-500/20 transition-all duration-300 relative overflow-hidden ${isFeaturedStyle ? 'border-2 border-amber-300/50 dark:border-amber-500/30 dark:bg-amber-900/10' : 'border border-white/50 dark:border-white/10'}`}
    >
      {teacher.isFeatured && (
         <div className="absolute top-0 right-0 bg-gradient-to-l from-amber-400 to-amber-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl flex items-center gap-1 shadow-md">
           <Star className="w-3 h-3 fill-white" /> الأبرز
         </div>
      )}
      
      <div className={`w-24 h-24 rounded-full flex items-center justify-center text-5xl shadow-inner group-hover:scale-110 transition-transform duration-500 overflow-hidden shrink-0 mb-4 ${isFeaturedStyle ? 'bg-gradient-to-br from-amber-100 to-amber-300 dark:from-amber-900 dark:to-orange-900 shadow-amber-500/20' : 'bg-gradient-to-br from-pink-200 to-purple-300 dark:from-purple-900 dark:to-pink-900 shadow-purple-500/20'}`}>
         {teacher.image && (teacher.image.startsWith('http') || teacher.image.startsWith('/') || teacher.image.startsWith('data:')) ? (
            <img src={teacher.image} alt={teacher.name} className="w-full h-full object-cover" />
         ) : (
            <span>{teacher.image || "🎓"}</span>
         )}
      </div>
      <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{teacher.name}</h4>
      <p className="text-purple-600 dark:text-purple-400 font-semibold mb-1">{teacher.subject}</p>
      
      <div className="flex flex-wrap justify-center gap-2 mb-4">
        <span className="text-xs bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300 px-2 py-1 rounded-md font-medium">
          {getTeacherGradesSummary(teacher)}
        </span>
        <span className="text-xs bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 px-2 py-1 rounded-md font-medium border border-purple-100 dark:border-purple-800">
          {categories.find(c => c.id === teacher.category)?.label || "قسم متخصص"}
        </span>
      </div>
      
      <div className="flex flex-col items-center gap-1 mb-6">
        <div className="flex items-center gap-1 mb-1">
          <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
          <span className="text-gray-700 dark:text-gray-300 font-bold">{teacher.rating}</span>
        </div>
        <span className="text-green-600 dark:text-green-400 font-bold text-sm bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-md border border-green-100 dark:border-green-800">
          تبدأ من {getTeacherPriceSummary(teacher)}
        </span>
      </div>
      <button
        disabled={!teacher.groups || teacher.groups.length === 0}
        onClick={() => handleBook(teacher)}
        className={`w-full mt-auto py-3 rounded-2xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${isFeaturedStyle ? 'bg-amber-500 text-white hover:bg-amber-600 shadow-md shadow-amber-500/20' : 'bg-white/40 dark:bg-white/5 text-purple-900 dark:text-purple-100 border border-white/50 dark:border-white/10 hover:bg-gradient-to-r hover:from-pink-500 hover:to-purple-600 hover:text-white hover:border-transparent'}`}
      >
        {!teacher.groups || teacher.groups.length === 0 ? "غير متاح حالياً" : "حجز الآن"}
      </button>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-purple-100 dark:from-gray-900 dark:to-purple-950 overflow-hidden relative font-[var(--font-cairo)]">
      {/* Decorative Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-pink-400 rounded-full mix-blend-multiply filter blur-[100px] opacity-30 animate-blob pointer-events-none"></div>
      <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] bg-purple-400 rounded-full mix-blend-multiply filter blur-[100px] opacity-30 animate-blob animation-delay-2000 pointer-events-none"></div>

      <nav className="relative z-10 w-full py-6 px-8 flex justify-between items-center glass border-b border-white/20 dark:border-white/5">
        <div className="flex items-center gap-2">
          <BookOpen className="text-purple-600 dark:text-purple-400 w-8 h-8" />
          <h1 className="text-2xl font-bold gradient-text pb-1">DevStep</h1>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={()=>document.getElementById('contact').scrollIntoView({behavior:'smooth'})} className="px-4 py-2 text-sm font-bold text-gray-700 dark:text-gray-300 hover:text-purple-600 transition">
             تواصل معنا
          </button>
          
          {user ? (
            <>
              <Link href={user.role === 'teacher' ? '/teacher/profile' : '/student/profile'} className="inline-block px-5 py-2 text-sm font-semibold rounded-full bg-purple-600 text-white hover:bg-purple-700 shadow-md shadow-purple-500/20 transition">
                مرحباً، {user.name}
              </Link>
              <button 
                onClick={logout}
                className="inline-block px-5 py-2 text-sm font-semibold rounded-full bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/20 dark:text-red-400 transition ml-2"
              >
                خروج
              </button>
            </>
          ) : (
            <Link href="/login" className="inline-block px-5 py-2 text-sm font-semibold rounded-full bg-purple-600 text-white hover:bg-purple-700 shadow-md shadow-purple-500/20 transition">
              تسجيل الدخول
            </Link>
          )}
          
          <Link href="/admin" className="inline-block px-5 py-2 text-sm font-semibold rounded-full bg-white/50 text-purple-900 hover:bg-white/80 dark:bg-white/10 dark:text-white dark:hover:bg-white/20 transition backdrop-blur-md border border-purple-200/50 dark:border-purple-800">
            لوحة الإدارة
          </Link>
        </div>
      </nav>
      <main className="relative z-10 max-w-7xl mx-auto px-6 py-16 flex flex-col items-center">
        
        {/* --- Hero Section --- */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-3xl flex flex-col items-center text-center mt-4 mb-20"
        >
          <span className="px-4 py-1.5 rounded-full bg-purple-100/80 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 font-bold text-sm mb-6 border border-purple-200 dark:border-purple-800 flex items-center gap-2">
             <Award className="w-4 h-4" /> أفضل المنصات التعليمية المتكاملة
          </span>
          <h2 className="text-5xl md:text-7xl font-extrabold text-gray-900 dark:text-white leading-[1.2] tracking-tight mb-6">
            مستقبلك يبدأ من هنا <br /> في <span className="gradient-text pb-2">قلب فيصل</span>
          </h2>
          <p className="text-lg md:text-xl text-gray-700 dark:text-gray-300 mb-10 max-w-2xl leading-relaxed">
            استكشف دورات اللغات، تقنيات البرمجة، والمواد الدراسية بأسعار مخصصة وفي مواعيد تناسب الجميع مع نخبة المحاضرين.
          </p>
          <div className="flex gap-4">
            <button 
              onClick={() => {
                const target = document.getElementById('featured') || document.getElementById('categories');
                if(target) target.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-8 py-4 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold text-lg shadow-xl shadow-purple-500/30 hover:scale-105 transition-transform"
            >
              استكشف الكورسات
            </button>
          </div>
        </motion.div>

        {/* --- Featured Teachers (أبرز المعلمين) --- */}
        {featuredTeachers.length > 0 && (
          <div id="featured" className="w-full w-full max-w-6xl mx-auto mb-20">
            <div className="flex items-center justify-between mb-8">
               <h3 className="text-3xl font-bold flex items-center gap-3 text-gray-900 dark:text-white">
                 <Star className="text-amber-500 fill-amber-500 w-8 h-8" /> نجوم المنصة الأبرز
               </h3>
               <div className="h-[2px] flex-1 bg-gradient-to-l from-transparent via-amber-300/50 to-transparent mx-6 hidden md:block"></div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredTeachers.map((teacher, idx) => (
                 <TeacherCard key={`feat-${teacher.id}`} teacher={teacher} isFeaturedStyle={true} />
              ))}
            </div>
          </div>
        )}

        {/* --- Categories Filters --- */}
        <div id="categories" className="w-full pt-16 border-t border-purple-200/50 dark:border-purple-800/50">
          <div className="text-center mb-10">
            <h3 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-l from-purple-800 to-pink-600 dark:from-purple-300 dark:to-pink-300 mb-4">
              تصفح الأقسام والمواد
            </h3>
            <p className="text-gray-600 dark:text-gray-400 font-medium">اختر القسم المناسب لك لعرض المحاضرين المتاحين به</p>
          </div>

          <div className="flex flex-wrap justify-center gap-3 mb-12">
            <button
                onClick={() => setActiveCategory("all")}
                className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all ${
                  activeCategory === "all" 
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-500/30 scale-105 border-transparent" 
                    : "bg-white/50 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300 hover:bg-purple-100 dark:hover:bg-purple-900/30 border border-purple-100 dark:border-purple-800"
                }`}
            >
              <Grid className="w-4 h-4" />
              جميع الأقسام
            </button>
            {categories.map(cat => {
              const IconComp = { Globe, Cpu, BookOpen, Grid }[cat.icon] || Grid;
              return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all ${
                  activeCategory === cat.id 
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-500/30 scale-105 border-transparent" 
                    : "bg-white/50 dark:bg-gray-800/50 text-gray-700 dark:text-gray-300 hover:bg-purple-100 dark:hover:bg-purple-900/30 border border-purple-100 dark:border-purple-800"
                }`}
              >
                <IconComp className="w-4 h-4" />
                {cat.label}
              </button>
            )})}
          </div>

          <AnimatePresence mode="wait">
            <motion.div 
              key={activeCategory}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
            >
              {filteredCategoryTeachers.length === 0 ? (
                 <div className="col-span-full py-20 text-center text-gray-500">لا يوجد معلمين متاحين في هذا القسم حالياً.</div>
              ) : (
                filteredCategoryTeachers.map((teacher) => (
                  <TeacherCard key={teacher.id} teacher={teacher} isFeaturedStyle={false} />
                ))
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* --- Contact Section --- */}
        <div id="contact" className="w-full mt-24 mb-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="w-full glass rounded-3xl p-8 md:p-12 relative overflow-hidden text-center border border-white/50 dark:border-white/10"
          >
            <div className="absolute top-[-50%] left-[-10%] w-64 h-64 bg-pink-400 rounded-full mix-blend-multiply filter blur-[80px] opacity-20 pointer-events-none"></div>
            <div className="absolute bottom-[-50%] right-[-10%] w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-[80px] opacity-20 pointer-events-none"></div>
            
            <div className="relative z-10">
              <h3 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                لديك استفسار أو تود الانضمام إلينا؟
              </h3>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-10 max-w-2xl mx-auto">
                سواء كنت طالباً تبحث عن الكورس المناسب أو مُعلماً/مراكز ترغب في تقديم محتواها التعليمي عبر منصتنا كشريك نجاح، تواصل معنا مباشرة!
              </p>
              
              <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                <a 
                  href="https://wa.me/201557460922" 
                  target="_blank"
                  rel="noreferrer"
                  className="w-full md:w-auto px-8 py-4 bg-green-500 hover:bg-green-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 transition hover:scale-105 shadow-xl shadow-green-500/20"
                >
                  <MessageCircle className="w-5 h-5" /> تواصل عبر واتساب (الطلاب)
                </a>
                <a 
                  href="https://wa.me/201557460922" 
                  target="_blank"
                  rel="noreferrer"
                  className="w-full md:w-auto px-8 py-4 bg-gray-900 dark:bg-white dark:text-gray-900 text-white hover:bg-gray-800 rounded-2xl font-bold flex items-center justify-center gap-2 transition hover:scale-105 shadow-xl"
                >
                  <MessageCircle className="w-5 h-5" /> مراسلة الإدارة للانضمام (المعلمين)
                </a>
              </div>
            </div>
          </motion.div>
        </div>

      </main>

      {/* Booking Modal */}
      <AnimatePresence>
        {isModalOpen && selectedTeacher && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/40 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-2xl rounded-3xl p-8 max-w-md w-full relative"
            >
              <button 
                onClick={handleCloseModal}
                className="absolute top-4 left-4 p-2 rounded-full bg-gray-100/50 dark:bg-white/10 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/20 transition"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              
              <div className="mb-8 text-center mt-2">
                <div className="w-20 h-20 rounded-full bg-purple-100 dark:bg-purple-900/50 flex items-center justify-center mx-auto mb-4 overflow-hidden border-2 border-purple-200 dark:border-purple-800 shadow-inner">
                  {selectedTeacher.image && (selectedTeacher.image.startsWith('http') || selectedTeacher.image.startsWith('/') || selectedTeacher.image.startsWith('data:')) ? (
                      <img src={selectedTeacher.image} alt={selectedTeacher.name} className="w-full h-full object-cover" />
                  ) : (
                      <span className="text-3xl">🎓</span>
                  )}
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">حجز مع {selectedTeacher.name}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  دورة: <span className="font-bold text-purple-600 dark:text-purple-400">{selectedTeacher.subject}</span>
                </p>
              </div>

              {successMsg ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center py-6"
                >
                  <CheckCircle2 className="w-16 h-16 text-green-500 mb-4" />
                  <h4 className="text-xl font-bold text-gray-900 dark:text-white">تم الحجز بنجاح!</h4>
                  <p className="text-gray-500 mt-2 text-center text-sm">سيتم التواصل معك لتأكيد الموعد عبر الواتساب.</p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">الاسم رباعي (الطالب)</label>
                    <div className="relative">
                      <UserCircle className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input 
                        required
                        type="text" 
                        value={formData.studentName}
                        onChange={(e) => setFormData({...formData, studentName: e.target.value})}
                        className="w-full pl-4 pr-10 py-3 rounded-xl bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition dark:text-white"
                        placeholder="الاسم كامل"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">رقم الواتساب للتواصل</label>
                    <div className="relative w-full">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-mono text-sm" dir="ltr">+20</span>
                      <input 
                        required
                        type="tel" 
                        dir="ltr"
                        value={formData.parentPhone}
                        onChange={(e) => setFormData({...formData, parentPhone: e.target.value})}
                        className="w-full pl-12 pr-4 py-3 rounded-xl bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition dark:text-white font-mono text-left"
                        placeholder="1xxxxxxxxx"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">اختر المجموعة والميعاد (Price)</label>
                    <div className="relative">
                      <ChevronDown className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
                      <select 
                        required
                        value={formData.groupId}
                        onChange={(e) => setFormData({...formData, groupId: e.target.value})}
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition dark:text-white appearance-none cursor-pointer"
                      >
                        <option value="" disabled className="dark:bg-gray-800">-- اختر المجموعة --</option>
                        {selectedTeacher.groups && selectedTeacher.groups.map(g => (
                          <option key={g.id} value={g.id} className="dark:bg-gray-800">
                             {g.grade} - {g.time} ({g.price} EGP)
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  
                  <button 
                    disabled={isSubmitting}
                    type="submit"
                    className="w-full mt-6 py-3.5 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white font-bold text-lg shadow-lg hover:shadow-purple-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>تأكيد الحجز الان <CheckCircle2 className="w-5 h-5" /></>
                    )}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
