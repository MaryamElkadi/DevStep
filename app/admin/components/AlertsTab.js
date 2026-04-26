"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Clock, Send, Users } from "lucide-react";

export default function AlertsTab({ showNotification }) {
  const [teachers, setTeachers] = useState([]);
  const [bookings, setBookings] = useState([]);
  
  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [delayTime, setDelayTime] = useState("");
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    const t = localStorage.getItem("devstep_teachers");
    if (t) setTeachers(JSON.parse(t));

    const b = localStorage.getItem("devstep_bookings");
    if (b) setBookings(JSON.parse(b));
  }, []);

  const selectedTeacher = teachers.find(t => t.id.toString() === selectedTeacherId);
  const selectedGroup = selectedTeacher?.groups.find(g => g.id.toString() === selectedGroupId);

  const affectedStudents = bookings.filter(b => b.group?.id.toString() === selectedGroupId);

  const handleBulkNotify = async (type) => {
    if (!selectedGroupId || affectedStudents.length === 0) return;
    
    // In actual implementation, you would send arrays to /api/bulk-notify
    // We will simulate it via loop for the mock
    setIsSending(true);

    let messageBase = "";
    if(type === "cancel") {
      messageBase = `تم إلغاء حصة مجموعة (${selectedGroup.grade}) للأستاذ ${selectedTeacher.name}. لمعرفة الموعد البديل يرجى التواصل مع الإدارة.`;
    } else if(type === "delay") {
      if(!delayTime) {
        alert("الرجاء كتابة مدة أو تفاصيل التأجيل (مثلاً: تأجيل ساعة)");
        setIsSending(false);
        return;
      }
      messageBase = `تنبيه: سيتم ${delayTime} لحصة مجموعة (${selectedGroup.grade}) للأستاذ ${selectedTeacher.name}.`;
    }

    try {
      // Simulate multiple requests
      const promises = affectedStudents.map(student => {
         return fetch("/api/notify", {
           method: "POST",
           headers: { "Content-Type": "application/json" },
           body: JSON.stringify({
             studentName: student.studentName,
             subject: "تنبيه طارئ",
             teacherName: selectedTeacher.name,
             parentPhone: student.parentPhone,
             customMessage: messageBase // Suppose the API handles this or we just pretend
           })
         });
      });

      await Promise.all(promises);
      
      showNotification(`تم إرسال إشعار الطوارئ بنجاح لعدد ${affectedStudents.length} طالب/ة.`);
      setSelectedGroupId("");
      setDelayTime("");
    } catch (e) {
       console.error("Bulk SMS Error:", e);
       showNotification("حدث خطأ أثناء الإرسال الجماعي");
    } finally {
       setIsSending(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 max-w-4xl mx-auto pl-0 md:pl-8">
      
      <div className="bg-gradient-to-br from-red-500 to-orange-600 rounded-3xl p-8 text-white shadow-lg relative overflow-hidden group">
        <AlertTriangle className="absolute left-[-20px] bottom-[-20px] w-40 h-40 opacity-10 group-hover:scale-110 group-hover:rotate-12 transition-transform duration-500" />
        <div className="relative z-10">
          <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
            <Send className="w-6 h-6" /> إشعارات الطوارئ والإلغاء
          </h2>
          <p className="text-red-100 mb-8 max-w-2xl">
            استخدم هذه الواجهة في حالة غياب المستر أو تأخر انطلاق الحصة، سيتم إرسال رسالة واتساب عاجلة وموحدة لكافة طلاب المجموعة المحددة بضغطة زر.
          </p>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-semibold mb-2 text-white/80">اختر المعلم الطارئ</label>
                <select value={selectedTeacherId} onChange={(e) => { setSelectedTeacherId(e.target.value); setSelectedGroupId(""); }} className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/30 text-white outline-none focus:ring-2 focus:ring-white/50 [&>option]:text-gray-900">
                  <option value="" disabled>-- حدد المعلم --</option>
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.name} ({t.subject})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 text-white/80">المجموعة المستهدفة</label>
                <select disabled={!selectedTeacherId} value={selectedGroupId} onChange={(e) => setSelectedGroupId(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/30 text-white outline-none focus:ring-2 focus:ring-white/50 disabled:opacity-50 [&>option]:text-gray-900">
                  <option value="" disabled>-- حدد المجموعة --</option>
                  {selectedTeacher && selectedTeacher.groups && selectedTeacher.groups.map(g => <option key={g.id} value={g.id}>{g.grade} - {g.time}</option>)}
                </select>
              </div>
            </div>

            <AnimatePresence>
              {selectedGroupId && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
                  
                  {affectedStudents.length === 0 ? (
                    <div className="bg-red-900/50 p-4 rounded-xl text-center border border-red-400/30">
                       هذه المجموعة لا تحتوي على أي طلاب للاتصال بهم حتى الآن.
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <div className="flex items-center gap-3 bg-red-900/30 p-4 rounded-xl border border-red-400/20">
                        <Users className="w-5 h-5 text-red-200" />
                        <span>سيتم إرسال الإشعار إلى <strong className="text-xl mx-1">{affectedStudents.length}</strong> طلاب في مجموعة ({selectedGroup?.grade}).</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        
                        {/* Cancellation Block */}
                        <div className="bg-white/10 p-5 rounded-xl border border-white/10">
                          <h4 className="font-bold flex items-center gap-2 mb-2"><AlertTriangle className="w-4 h-4" /> إلغاء الحصة كلياً</h4>
                          <p className="text-sm text-red-100 mb-4 opacity-80">سيتم تنبيه الطلاب بإلغاء ميعاد اليوم نهائياً والتواصل لمعرفة البديل.</p>
                          <button 
                            disabled={isSending}
                            onClick={() => handleBulkNotify("cancel")} 
                            className="w-full py-3 bg-red-600 hover:bg-red-700 active:scale-95 transition-all text-white font-bold rounded-lg disabled:opacity-50 flex items-center justify-center"
                          >
                            {isSending ? "جاري الإرسال..." : "إرسال رسالة الإلغاء الشامل"}
                          </button>
                        </div>

                        {/* Delays Block */}
                        <div className="bg-white/10 p-5 rounded-xl border border-white/10">
                          <h4 className="font-bold flex items-center gap-2 mb-2"><Clock className="w-4 h-4" /> تأجيل الحصة مؤقتاً</h4>
                          <input 
                            value={delayTime}
                            onChange={e => setDelayTime(e.target.value)}
                            placeholder="مثال: تأجيل الحصة لمدة ساعة ونصف"
                            className="w-full px-3 py-2 mb-3 rounded-lg bg-white/20 border border-white/30 text-white placeholder-white/50 text-sm outline-none focus:bg-white/30"
                          />
                          <button 
                            disabled={isSending}
                            onClick={() => handleBulkNotify("delay")} 
                            className="w-full py-3 bg-orange-500 hover:bg-orange-600 active:scale-95 transition-all text-white font-bold rounded-lg disabled:opacity-50 flex items-center justify-center"
                          >
                            {isSending ? "جاري الإرسال..." : "إرسال رسالة التأجيل المحددة"}
                          </button>
                        </div>

                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </div>
      </div>
    </motion.div>
  );
}
