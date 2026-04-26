"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, Trash2, UserPlus, Clock } from "lucide-react";

export default function AttendanceTab({ showNotification }) {
  const [bookings, setBookings] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [filterTeacher, setFilterTeacher] = useState("");
  const [filterGroup, setFilterGroup] = useState("");

  const [showAddForm, setShowAddForm] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: "", phone: "", teacherId: "", groupId: "" });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const storedBookings = localStorage.getItem("devstep_bookings");
    if (storedBookings) {
      setBookings(JSON.parse(storedBookings));
    }
    const storedTeachers = localStorage.getItem("devstep_teachers");
    if (storedTeachers) {
      setTeachers(JSON.parse(storedTeachers));
    }
    setLoading(false);
  };

  const saveBookings = (newBookings) => {
    setBookings(newBookings);
    localStorage.setItem("devstep_bookings", JSON.stringify(newBookings));
  };

  const handleToggleAttendance = async (bookingId, currentStatus) => {
    const isPresent = currentStatus !== "Present";
    const newStatus = isPresent ? "Present" : "Absent";

    const updatedBookings = bookings.map(b => 
      b.id === bookingId ? { ...b, status: newStatus } : b
    );
    saveBookings(updatedBookings);

    const booking = updatedBookings.find(b => b.id === bookingId);
    
    if (isPresent) {
      try {
        const res = await fetch("/api/notify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentName: booking.studentName,
            subject: booking.teacher?.subject || "مادة",
            teacherName: booking.teacher?.name || "المعلم",
            parentPhone: booking.parentPhone,
            isPresent: true
          })
        });
        const data = await res.json();
        if (data.success) {
          showNotification(`تم إثبات الحضور لـ ${booking.studentName}`);
        }
      } catch (err) {
        console.error("Failed to notify", err);
      }
    } else {
      showNotification(`تم التراجع عن إثبات الحضور لـ ${booking.studentName}`);
    }
  };

  const handleDeleteBooking = (bookingId, studentName) => {
    if(confirm(`هل أنت متأكد من حذف الحجز الخاص بـ ${studentName}؟`)) {
      const updatedBookings = bookings.filter(b => b.id !== bookingId);
      saveBookings(updatedBookings);
      showNotification(`تم حذف الحجز بنجاح`);
    }
  };

  const handleAddStudent = (e) => {
    e.preventDefault();
    if(!newStudent.name || !newStudent.phone || !newStudent.teacherId || !newStudent.groupId) return;

    const selectedTeacher = teachers.find(t => t.id.toString() === newStudent.teacherId);
    if(!selectedTeacher) return;
    const selectedGroup = selectedTeacher.groups.find(g => g.id.toString() === newStudent.groupId);
    if(!selectedGroup) return;

    const newBooking = {
      id: Date.now(),
      studentName: newStudent.name,
      parentPhone: newStudent.phone,
      teacher: { ...selectedTeacher, groups: [] }, // flatten to prevent huge duplication
      group: selectedGroup,
      status: "Absent",
      date: new Date().toLocaleDateString('ar-EG')
    };

    saveBookings([...bookings, newBooking]);
    setNewStudent({ name: "", phone: "", teacherId: "", groupId: "" });
    setShowAddForm(false);
    showNotification("تم إضافة الطالب وتسجيله في المجموعة بنجاح!");
  };

  const currentTeacherForForm = newStudent.teacherId ? teachers.find(t => t.id.toString() === newStudent.teacherId) : null;
  
  // Filter Logic
  const filteredBookings = bookings.filter(b => {
    if (filterTeacher && b.teacher?.id.toString() !== filterTeacher) return false;
    if (filterGroup && b.group?.id.toString() !== filterGroup) return false;
    return true;
  });

  const selectedFilterTeacher = filterTeacher ? teachers.find(t => t.id.toString() === filterTeacher) : null;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-md">
        <div>
          <h2 className="text-2xl font-bold mb-1">الطلاب والمجموعات</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">إدارة الحضور واختيار وتصفية طلاب المجموعات.</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-500/30 transition-all active:scale-95"
        >
          {showAddForm ? "إلغاء الإضافة" : <><UserPlus className="w-5 h-5" /> طالب جديد</>}
        </button>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <motion.form 
            initial={{ opacity: 0, height: 0 }} 
            animate={{ opacity: 1, height: "auto" }} 
            exit={{ opacity: 0, height: 0 }}
            className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-3xl border border-blue-100 dark:border-blue-800 shadow-sm overflow-hidden"
            onSubmit={handleAddStudent}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="block text-sm font-semibold mb-1">اسم الطالب رباعي</label>
                <input required value={newStudent.name} onChange={(e)=>setNewStudent({...newStudent, name:e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800" placeholder="أحمد سعيد..." />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">رقم ولي الأمر</label>
                <input required type="tel" value={newStudent.phone} onChange={(e)=>setNewStudent({...newStudent, phone:e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 font-mono text-left" dir="ltr" placeholder="10..." />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">المعلم</label>
                <select required value={newStudent.teacherId} onChange={(e)=>{ setNewStudent({...newStudent, teacherId:e.target.value, groupId: ""}) }} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800">
                  <option value="" disabled>-- اختر المعلم --</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.subject})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">المجموعة والميعاد</label>
                <select required disabled={!newStudent.teacherId} value={newStudent.groupId} onChange={(e)=>setNewStudent({...newStudent, groupId:e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 disabled:opacity-50">
                  <option value="" disabled>-- اختر المجموعة --</option>
                  {currentTeacherForForm && currentTeacherForForm.groups && currentTeacherForForm.groups.map(g => (
                    <option key={g.id} value={g.id}>{g.grade} - {g.time}</option>
                  ))}
                </select>
              </div>
            </div>
            <button type="submit" className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold shadow-md hover:bg-blue-700">تأكيد حجز الطالب</button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: "إجمالي الحجوزات الظاهرة", value: filteredBookings.length, color: "from-blue-500 to-indigo-600" },
          { title: "حاضر", value: filteredBookings.filter(b => b.status === "Present").length, color: "from-green-400 to-emerald-600" },
          { title: "غائب", value: filteredBookings.filter(b => b.status === "Absent").length, color: "from-pink-500 to-rose-600" }
        ].map((stat, idx) => (
          <motion.div key={idx} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }} className="bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-md relative overflow-hidden group">
            <div className={`absolute top-0 right-0 w-2 h-full bg-gradient-to-b ${stat.color} transition-all duration-300 group-hover:w-full group-hover:opacity-10`}></div>
            <h3 className="text-gray-500 dark:text-gray-400 font-medium mb-2 relative z-10">{stat.title}</h3>
            <p className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-l from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 relative z-10">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-lg border border-gray-100 dark:border-gray-800 overflow-hidden">
        
        {/* FILTERS */}
        <div className="p-4 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800 flex flex-col md:flex-row gap-4 items-center">
          <span className="font-bold text-gray-700 dark:text-gray-300 whitespace-nowrap">تصفية السجل:</span>
          <select value={filterTeacher} onChange={(e) => { setFilterTeacher(e.target.value); setFilterGroup(""); }} className="w-full md:w-auto px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-purple-500 bg-white dark:bg-gray-900">
             <option value="">جميع المعلمين</option>
             {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>

          <select disabled={!filterTeacher} value={filterGroup} onChange={(e) => setFilterGroup(e.target.value)} className="w-full md:w-auto px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-purple-500 bg-white dark:bg-gray-900 disabled:opacity-50">
             <option value="">جميع المجموعات للمعلم</option>
             {selectedFilterTeacher && selectedFilterTeacher.groups && selectedFilterTeacher.groups.map(g => <option key={g.id} value={g.id}>{g.grade} ({g.time})</option>)}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-gray-50/50 dark:bg-gray-800/20 border-b border-gray-100 dark:border-gray-800 text-gray-600 dark:text-gray-400">
                <th className="px-6 py-5 font-semibold text-sm">تاريخ التسجيل</th>
                <th className="px-6 py-5 font-semibold text-sm">الطالب والمجموعة</th>
                <th className="px-6 py-5 font-semibold text-sm">رقم التواصل</th>
                <th className="px-6 py-5 font-semibold text-sm">المعلم</th>
                <th className="px-6 py-5 font-semibold text-left text-sm">الحالة والحضور</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {loading ? (
                <tr><td colSpan="5" className="px-6 py-10 text-center text-gray-500">جاري التحميل...</td></tr>
              ) : filteredBookings.length === 0 ? (
                <tr><td colSpan="5" className="px-6 py-10 text-center text-gray-500 font-medium text-lg">لا توجد حجوزات في هذه القائمة</td></tr>
              ) : (
                filteredBookings.map((booking, idx) => (
                  <motion.tr key={booking.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: idx * 0.05 }} className="hover:bg-gray-50 dark:hover:bg-gray-800/20 transition group">
                    <td className="px-6 py-5 text-sm text-gray-500 dark:text-gray-400 font-mono" dir="ltr">{booking.date}</td>
                    <td className="px-6 py-5 min-w-[200px]">
                      <div className="font-bold text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition">{booking.studentName}</div>
                      <div className="flex items-center gap-2 mt-1">
                         <span className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded text-gray-700 dark:text-gray-300">{booking.group?.grade || booking.academicYear || "مجموعة مجهولة"}</span>
                         {booking.group?.time && <span className="text-[10px] text-gray-400 flex items-center gap-1"><Clock className="w-3 h-3"/> {booking.group.time}</span>}
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300 font-mono text-sm" dir="ltr">
                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                        <span>+20</span>
                        <span>{booking.parentPhone.replace(/(.{3})/, '$1-')}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="font-semibold text-gray-800 dark:text-gray-200">{booking.teacher?.name}</div>
                      <div className="text-xs text-purple-600 dark:text-purple-400 mt-1.5">{booking.teacher?.subject}</div>
                    </td>
                    <td className="px-6 py-5 text-left">
                      <div className="flex items-center justify-end gap-3">
                         <span className={`text-sm font-bold ${booking.status === "Present" ? 'text-green-600 dark:text-green-400' : 'text-gray-400 dark:text-gray-500'}`}>
                           {booking.status === "Present" ? "حاضر" : "غائب"}
                         </span>
                         <button onClick={() => handleToggleAttendance(booking.id, booking.status)} className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors duration-300 focus:outline-none shadow-inner mx-2 ${ booking.status === "Present" ? 'bg-gradient-to-r from-green-400 to-emerald-500 border border-green-500/50' : 'bg-gray-200 dark:bg-gray-800 border border-gray-300 dark:border-gray-700'}`}>
                          <span className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition-transform duration-300 ${booking.status === "Present" ? '-translate-x-7' : '-translate-x-1'}`} />
                         </button>
                         <button onClick={() => handleDeleteBooking(booking.id, booking.studentName)} className="p-2 bg-red-50 text-red-500 hover:bg-red-100 rounded-lg transition dark:bg-red-900/20 dark:hover:bg-red-900/40">
                            <Trash2 className="w-4 h-4" />
                         </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
