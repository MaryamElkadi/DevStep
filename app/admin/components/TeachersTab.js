"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, UserPlus, Image as ImageIcon, Users, Clock, DollarSign, X, CheckCircle, Star, Edit3 } from "lucide-react";

export default function TeachersTab({ showNotification }) {
  const [teachers, setTeachers] = useState([]);
  const [categories, setCategories] = useState([]);
  
  // Form States
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTeacherId, setEditingTeacherId] = useState(null);
  
  const [newTeacher, setNewTeacher] = useState({ name: "", subject: "", image: "", category: "school", isFeatured: false, groups: [] });
  const [newGroup, setNewGroup] = useState({ grade: "", time: "", price: 100 });

  useEffect(() => {
    const stored = localStorage.getItem("devstep_teachers");
    if (stored) {
      setTeachers(JSON.parse(stored));
    }
    
    const storedCats = localStorage.getItem("devstep_categories");
    if(storedCats) {
       setCategories(JSON.parse(storedCats));
    } else {
       setCategories([
          { id: "english", label: "English Courses" },
          { id: "tech", label: "Technology Courses" },
          { id: "school", label: "مواد تعليمية ودراسية" }
       ]);
    }
  }, []);

  const saveTeachers = (data) => {
    setTeachers(data);
    localStorage.setItem("devstep_teachers", JSON.stringify(data));
  };

  const handleImageUpload = (e) => {
    e.preventDefault();
    const file = e.dataTransfer ? e.dataTransfer.files[0] : e.target.files[0];
    if(!file || !file.type.startsWith("image/")) return;
    
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new window.Image();
      img.src = ev.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;
        if(width > 400 || height > 400) {
           const ratio = Math.min(400/width, 400/height);
           width *= ratio;
           height *= ratio;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        setNewTeacher({...newTeacher, image: canvas.toDataURL("image/webp", 0.8)});
      };
    };
    reader.readAsDataURL(file);
  };

  const handleAddGroupToNewTeacher = () => {
    if(!newGroup.grade || !newGroup.time || !newGroup.price) {
      alert("الرجاء استكمال بيانات المجموعة");
      return;
    }
    const group = { ...newGroup, id: Date.now() };
    setNewTeacher({ ...newTeacher, groups: [...newTeacher.groups, group] });
    setNewGroup({ grade: "", time: "", price: 100 });
  };

  const handleRemoveGroupFromNewTeacher = (gid) => {
    setNewTeacher({ ...newTeacher, groups: newTeacher.groups.filter(g => g.id !== gid) });
  };

  const resetForm = () => {
    setNewTeacher({ name: "", subject: "", image: "", category: categories[0]?.id || "school", isFeatured: false, groups: [] });
    setNewGroup({ grade: "", time: "", price: 100 });
    setEditingTeacherId(null);
    setShowAddForm(false);
  };

  const handleEditTeacherMode = (teacher) => {
    setNewTeacher({
      name: teacher.name,
      subject: teacher.subject,
      image: teacher.image,
      category: teacher.category || "school",
      isFeatured: teacher.isFeatured || false,
      groups: teacher.groups ? [...teacher.groups] : []
    });
    setEditingTeacherId(teacher.id);
    setShowAddForm(true);
    // Scroll to top to see form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveTeacher = (e) => {
    e.preventDefault();
    if(!newTeacher.name || !newTeacher.subject) {
      alert("الاسم والمادة مطلوبان");
      return;
    }
    if(newTeacher.groups.length === 0) {
      alert("يجب إضافة مجموعة واحدة على الأقل للمعلم");
      return;
    }
    
    const finalImage = newTeacher.image.trim() === "" ? `https://i.pravatar.cc/150?u=${Date.now()}` : newTeacher.image;

    const payload = {
      name: newTeacher.name,
      subject: newTeacher.subject,
      rating: 5.0, // Fixed rating
      image: finalImage,
      category: newTeacher.category,
      isFeatured: newTeacher.isFeatured,
      groups: newTeacher.groups
    };

    if (editingTeacherId) {
      // Update
      const updated = teachers.map(t => t.id === editingTeacherId ? { ...t, ...payload } : t);
      saveTeachers(updated);
      showNotification("تم تحديث بيانات المعلم بنجاح");
    } else {
      // Insert
      saveTeachers([...teachers, { ...payload, id: Date.now() }]);
      showNotification("تم إضافة المعلم بنجاح");
    }

    resetForm();
  };

  const handleDelete = (id, name) => {
    if(confirm(`هل أنت متأكد من حذف ${name} وجميع المجموعات التابعة له؟`)) {
      saveTeachers(teachers.filter(t => t.id !== id));
      showNotification("تم حذف المعلم بنجاح");
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex justify-between items-center bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-md">
        <div>
          <h2 className="text-2xl font-bold mb-1">المعلمون والمجموعات ({teachers.length})</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">إدارة المعلمين وتحديث بياناتهم وتصنيفاتهم.</p>
        </div>
        <button 
          onClick={() => {
            if (showAddForm) {
              resetForm();
            } else {
              setNewTeacher({...newTeacher, category: categories.length > 0 ? categories[0].id : "school"})
              setShowAddForm(true);
            }
          }}
          className={`flex items-center gap-2 px-5 py-3 text-white rounded-xl font-bold shadow-lg transition-all active:scale-95 ${showAddForm ? 'bg-gray-500 hover:bg-gray-600 shadow-gray-500/30' : 'bg-purple-600 hover:bg-purple-700 shadow-purple-500/30'}`}
        >
          {showAddForm ? "إلغاء النافذة" : <><UserPlus className="w-5 h-5" /> بناء معلم/كورس جديد</>}
        </button>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: -20 }} 
            animate={{ opacity: 1, scale: 1, y: 0 }} 
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className={`p-6 md:p-8 rounded-3xl border shadow-sm overflow-hidden flex flex-col gap-8 ${editingTeacherId ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800' : 'bg-purple-50 dark:bg-purple-900/20 border-purple-100 dark:border-purple-800'}`}
          >
            <div className="flex items-center gap-2 mb-[-10px]">
               {editingTeacherId ? <Edit3 className="w-6 h-6 text-blue-600 dark:text-blue-400"/> : <Plus className="w-6 h-6 text-purple-600 dark:text-purple-400"/>}
               <h3 className={`text-xl font-bold ${editingTeacherId ? 'text-blue-900 dark:text-blue-300' : 'text-purple-900 dark:text-purple-300'}`}>
                 {editingTeacherId ? `وضع التعديل: ${newTeacher.name}` : "إضافة معلم / كورس جديد"}
               </h3>
            </div>

            {/* Teacher Base Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-semibold mb-1">الاسم/المحاضر</label>
                <input required value={newTeacher.name} onChange={(e)=>setNewTeacher({...newTeacher, name:e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 outline-none focus:ring-2 focus:ring-purple-500 dark:bg-gray-900/40" placeholder="أ. أحمد..." />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">المادة المدرسية / الكورس</label>
                <input required value={newTeacher.subject} onChange={(e)=>setNewTeacher({...newTeacher, subject:e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 outline-none focus:ring-2 focus:ring-purple-500 dark:bg-gray-900/40" placeholder="الرياضيات أو React.js..." />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">القسم</label>
                <select value={newTeacher.category} onChange={(e)=>setNewTeacher({...newTeacher, category:e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 outline-none focus:ring-2 focus:ring-purple-500 dark:bg-gray-900/40 text-gray-900 dark:text-white">
                  {categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select>
              </div>
              <div className="lg:col-span-2">
                <label className="block text-sm font-semibold mb-1">الصورة (رابط URL أو رفع ملف)</label>
                <div 
                  className="relative flex items-center justify-center p-2 rounded-xl border-2 border-dashed border-purple-200 dark:border-purple-800 bg-white dark:bg-gray-900/50"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleImageUpload}
                >
                   {newTeacher.image && newTeacher.image.length > 5 ? (
                      <div className="flex gap-3 items-center w-full overflow-hidden">
                         <img src={newTeacher.image} className="w-10 h-10 rounded-md bg-white object-cover shrink-0" />
                         <input type="text" value={newTeacher.image} onChange={(e)=>setNewTeacher({...newTeacher, image:e.target.value})} className="flex-1 bg-transparent border-none outline-none text-xs truncate dark:text-gray-300" />
                         <button onClick={()=>setNewTeacher({...newTeacher, image:""})} className="text-red-500 font-bold text-xs px-2 shrink-0 bg-red-50 dark:bg-red-900/40 p-1.5 rounded-lg">مسح</button>
                      </div>
                   ) : (
                      <div className="flex w-full items-center gap-3 px-2">
                         <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="fUpload1" />
                         <button onClick={()=>document.getElementById("fUpload1").click()} className="px-4 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition">رفع صورة</button>
                         <input type="url" value={newTeacher.image} onChange={(e)=>setNewTeacher({...newTeacher, image:e.target.value})} className="w-full bg-transparent border-none outline-none text-sm dark:text-gray-300 placeholder-gray-400" placeholder="أسقط الملف هنا.. أو ضع الرابط" />
                      </div>
                   )}
                </div>
              </div>
              <div className={`flex items-center justify-start gap-3 mt-6 p-4 rounded-xl border cursor-pointer ${newTeacher.isFeatured ? 'bg-amber-100 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700' : 'bg-white dark:bg-gray-900/40 border-gray-200 dark:border-gray-800'}`} onClick={() => setNewTeacher({...newTeacher, isFeatured: !newTeacher.isFeatured})}>
                <div className={`w-6 h-6 rounded flex items-center justify-center transition-colors ${newTeacher.isFeatured ? 'bg-amber-500 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}>
                   {newTeacher.isFeatured && <CheckCircle className="w-4 h-4" />}
                </div>
                <div className="select-none">
                  <p className={`font-bold ${newTeacher.isFeatured ? 'text-amber-900 dark:text-amber-400' : 'text-gray-700 dark:text-gray-300'}`}>تمييز كـ معلّم بارز؟</p>
                  <p className="text-[10px] text-gray-500 mt-0.5">سيتم عرضه بمساحة الشرف بالرئيسية.</p>
                </div>
              </div>
            </div>

            {/* Groups Builder */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-800 shadow-inner">
               <h4 className="font-bold flex items-center gap-2 mb-4 text-gray-800 dark:text-gray-200"><Users className="w-5 h-5" /> مجموعات ومواعيد المعلم</h4>
               
               {/* Add Group Row */}
               <div className="flex flex-col md:flex-row items-end gap-3 mb-6 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800">
                  <div className="w-full md:w-1/3">
                    <label className="block text-xs font-semibold mb-1 text-gray-500">المرحلة / اسم المجموعة</label>
                    <input value={newGroup.grade} onChange={(e)=>setNewGroup({...newGroup, grade:e.target.value})} className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 outline-none focus:border-purple-500 bg-white dark:bg-gray-900" placeholder="الثالث الثانوي أو Level 1" />
                  </div>
                  <div className="w-full md:w-1/3">
                    <label className="block text-xs font-semibold mb-1 text-gray-500">الميعاد (يوم وساعة)</label>
                    <div className="relative">
                      <Clock className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input value={newGroup.time} onChange={(e)=>setNewGroup({...newGroup, time:e.target.value})} className="w-full pr-8 pl-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 outline-none focus:border-purple-500 bg-white dark:bg-gray-900" placeholder="السبت والاثنين 5 م" />
                    </div>
                  </div>
                  <div className="w-full md:w-1/4">
                    <label className="block text-xs font-semibold mb-1 text-gray-500">سعر الحصة / الدورة</label>
                    <div className="relative">
                      <DollarSign className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <input type="number" min="0" value={newGroup.price} onChange={(e)=>setNewGroup({...newGroup, price:e.target.value})} className="w-full pr-8 pl-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 outline-none focus:border-purple-500 bg-white dark:bg-gray-900 font-mono text-left" dir="ltr" />
                    </div>
                  </div>
                  <button type="button" onClick={handleAddGroupToNewTeacher} className="w-full md:w-auto px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg font-bold transition flex items-center justify-center gap-1 hover:opacity-80">
                    <Plus className="w-4 h-4" /> إضافة
                  </button>
               </div>

               {/* Listed Groups */}
               {newTeacher.groups.length > 0 ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                   {newTeacher.groups.map(g => (
                     <div key={g.id} className="flex items-center justify-between p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
                        <div>
                          <p className="font-bold text-sm text-gray-900 dark:text-gray-100">{g.grade}</p>
                          <p className="text-xs text-gray-500 font-mono mt-0.5" dir="ltr">{g.time} | {g.price} EGP</p>
                        </div>
                        <button type="button" onClick={()=>handleRemoveGroupFromNewTeacher(g.id)} className="text-red-400 hover:text-red-600 p-1 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 rounded-md transition"><X className="w-4 h-4" /></button>
                     </div>
                   ))}
                 </div>
               ) : (
                 <p className="text-sm text-center text-red-500 font-medium">يجب إضافة مجموعة وميعاد واحد على الأقل للمحاضر.</p>
               )}
            </div>

            <button onClick={handleSaveTeacher} className={`px-6 py-4 text-white rounded-xl font-bold shadow-md hover:opacity-90 w-full text-lg flex items-center justify-center gap-2 ${editingTeacherId ? 'bg-blue-600' : 'bg-gradient-to-r from-pink-500 to-purple-600'}`}>
              {editingTeacherId ? <><CheckCircle className="w-5 h-5"/> تحديث البيانات للمُعلم</> : <><Plus className="w-5 h-5"/> إضافة واعتماد المعلم الجديد</>}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teachers.map((teacher) => (
          <div key={teacher.id} className="bg-white dark:bg-gray-900 rounded-3xl p-6 border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col gap-4 group relative overflow-hidden">
            {teacher.isFeatured && (
               <div className="absolute top-3 left-3 bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-400 text-[10px] font-bold px-2 py-1 rounded border border-amber-200 dark:border-amber-800 flex items-center gap-1 z-20">
                 <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> بارز
               </div>
            )}
            
            <div className="flex items-start justify-between relative z-10 w-full">
              <div className="flex items-center gap-3 w-full pr-1">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0">
                  {teacher.image && (teacher.image.startsWith('http') || teacher.image.startsWith('/') || teacher.image.startsWith('data:')) ? (
                    <img src={teacher.image} alt={teacher.name} className="w-full h-full object-cover" />
                  ) : (
                    <span>{teacher.image || "🎓"}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-lg dark:text-white truncate">{teacher.name}</h3>
                  <p className="text-purple-600 dark:text-purple-400 text-sm font-medium truncate">{teacher.subject}</p>
                  <span className="text-[10px] text-gray-500 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded mt-1 inline-block">
                    {categories.find(c => c.id === teacher.category)?.label || "قسم متخصص"}
                  </span>
                </div>
              </div>
              <div className="flex gap-1 shrink-0 ml-1">
                <button onClick={() => handleEditTeacherMode(teacher)} className="p-2 bg-blue-50 text-blue-500 hover:bg-blue-500 hover:text-white rounded-lg transition-colors dark:bg-blue-900/20 dark:hover:bg-blue-600">
                  <Edit3 className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(teacher.id, teacher.name)} className="p-2 bg-red-50 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition-colors dark:bg-red-900/20 dark:hover:bg-red-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            {/* Teacher Groups list inline */}
            <div className="mt-2 border-t border-gray-100 dark:border-gray-800 pt-4 space-y-2 relative z-10">
              <p className="text-xs font-bold text-gray-400 mb-2">المجموعات الحالية ({teacher.groups?.length || 0}):</p>
              {teacher.groups && teacher.groups.map(g => (
                <div key={g.id} className="text-xs flex items-center justify-between bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg border border-gray-100 dark:border-gray-800">
                  <div>
                    <strong className="text-gray-700 dark:text-gray-300 block">{g.grade}</strong>
                    <span className="text-gray-500 font-mono block mt-1">{g.time}</span>
                  </div>
                  <span className="font-bold font-mono text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded">{g.price} EGP</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
