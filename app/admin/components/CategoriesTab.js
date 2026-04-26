"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Globe, Cpu, BookOpen, Star, UserPlus, X, Clock, DollarSign, Image as ImageIcon, CheckCircle, Edit3, Grid } from "lucide-react";

const INITIAL_CATEGORIES = [
  { id: "english", label: "English Courses", icon: "Globe", color: "text-blue-500", bg: "bg-blue-50 dark:bg-dark-900/20", border: "border-blue-200" },
  { id: "tech", label: "Technology Courses", icon: "Cpu", color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-900/20", border: "border-purple-200" },
  { id: "school", label: "مواد تعليمية ودراسية", icon: "BookOpen", color: "text-pink-500", bg: "bg-pink-50 dark:bg-pink-900/20", border: "border-pink-200" }
];

const ICONS = { Globe, Cpu, BookOpen, Grid, Star, Clock };

export default function CategoriesTab({ showNotification }) {
  const [categories, setCategories] = useState([]);
  const [teachers, setTeachers] = useState([]);
  
  // States for Teacher Management
  const [addingToCategory, setAddingToCategory] = useState(null); 
  const [editingTeacherId, setEditingTeacherId] = useState(null);
  const [newTeacher, setNewTeacher] = useState({ name: "", subject: "", image: "", isFeatured: false, groups: [] });
  const [newGroup, setNewGroup] = useState({ grade: "", time: "", price: 100 });

  // States for Category Management
  const [showAddCat, setShowAddCat] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [editingCatId, setEditingCatId] = useState(null);
  const [editingCatName, setEditingCatName] = useState("");

  useEffect(() => {
    const storedCats = localStorage.getItem("devstep_categories");
    if (storedCats) {
      setCategories(JSON.parse(storedCats));
    } else {
      setCategories(INITIAL_CATEGORIES);
      localStorage.setItem("devstep_categories", JSON.stringify(INITIAL_CATEGORIES));
    }

    const storedT = localStorage.getItem("devstep_teachers");
    if (storedT) {
      setTeachers(JSON.parse(storedT));
    }
  }, []);

  const saveTeachers = (data) => {
    setTeachers(data);
    localStorage.setItem("devstep_teachers", JSON.stringify(data));
  };
  const saveCategories = (data) => {
    setCategories(data);
    localStorage.setItem("devstep_categories", JSON.stringify(data));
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

  // --- Category Handlers ---
  const handleAddCategory = (e) => {
    e.preventDefault();
    if(!newCatName.trim()) return;
    const newCat = {
      id: "cat_" + Date.now(),
      label: newCatName,
      icon: "Grid",
      color: "text-red-500",
      bg: "bg-red-50 dark:bg-red-900/20",
      border: "border-red-200 dark:border-red-800"
    };
    saveCategories([...categories, newCat]);
    setNewCatName("");
    setShowAddCat(false);
    showNotification("تم إضافة القسم الجديد بنجاح");
  };

  const handleUpdateCategory = (id) => {
    if(!editingCatName.trim()) return;
    const updated = categories.map(c => c.id === id ? { ...c, label: editingCatName } : c);
    saveCategories(updated);
    setEditingCatId(null);
    showNotification("تم تعديل اسم القسم بنجاح");
  };

  const handleDeleteCategory = (id) => {
    const hasItems = teachers.some(t => t.category === id);
    if(hasItems) {
      alert("لا يمكن حذف القسم! الرجاء حذف الكورسات/المعلمين المنتمين له أولاً.");
      return;
    }
    if(confirm("هل أنت متأكد من حذف هذا القسم؟")) {
      saveCategories(categories.filter(c => c.id !== id));
      showNotification("تم حذف القسم");
    }
  };

  // --- Teacher Handlers ---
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

  const handleSaveItem = (e) => {
    e.preventDefault();
    if(!newTeacher.name || !newTeacher.subject) {
      alert("الاسم والمادة مطلوبان");
      return;
    }
    if(newTeacher.groups.length === 0) {
      alert("يجب إضافة مجموعة/ميعاد واحد على الأقل");
      return;
    }
    
    const finalImage = newTeacher.image.trim() === "" ? `https://i.pravatar.cc/150?u=${Date.now()}` : newTeacher.image;

    const payload = {
      name: newTeacher.name,
      subject: newTeacher.subject,
      rating: 5.0,
      image: finalImage,
      category: addingToCategory,
      isFeatured: newTeacher.isFeatured,
      groups: newTeacher.groups
    };

    if (editingTeacherId) {
      const updated = teachers.map(t => t.id === editingTeacherId ? { ...t, ...payload } : t);
      saveTeachers(updated);
      showNotification("تم تحديث الكورس/المعلم بنجاح");
    } else {
      saveTeachers([...teachers, { ...payload, id: Date.now() }]);
      showNotification("تم إضافة الكورس/المعلم للقسم بنجاح");
    }

    setAddingToCategory(null);
    setEditingTeacherId(null);
    setNewTeacher({ name: "", subject: "", image: "", isFeatured: false, groups: [] });
  };

  const handleEditItem = (item) => {
    setNewTeacher({
      name: item.name,
      subject: item.subject,
      image: item.image,
      isFeatured: item.isFeatured || false,
      groups: item.groups ? [...item.groups] : []
    });
    setEditingTeacherId(item.id);
    setAddingToCategory(item.category);
    // Scroll near the top where forms usually appear relative to the category block
  };

  const handleDelete = (id, name) => {
    if(confirm(`هل أنت متأكد من حذف ${name}؟`)) {
      saveTeachers(teachers.filter(t => t.id !== id));
      showNotification("تم الحذف بنجاح");
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-gray-900 p-6 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-md">
        <div>
          <h2 className="text-2xl font-bold mb-1">إدارة الأقسام (Categories)</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm">أضف أقساماً جديدة وعدّل مسمياتها وأضف العناصر بداخلها مباشرة.</p>
        </div>
        <button 
          onClick={() => setShowAddCat(!showAddCat)}
          className="flex items-center gap-2 px-5 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold shadow-lg shadow-red-500/30 transition-all active:scale-95"
        >
          {showAddCat ? "إلغاء الأمر" : <><Plus className="w-5 h-5" /> إضافة قسم جديد</>}
        </button>
      </div>

      <AnimatePresence>
        {showAddCat && (
          <motion.form 
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
            onSubmit={handleAddCategory}
            className="flex gap-4 bg-red-50 dark:bg-red-900/20 p-6 rounded-3xl border border-red-200 dark:border-red-900 overflow-hidden"
          >
            <div className="flex-1">
              <label className="block text-sm font-bold text-red-900 dark:text-red-300 mb-2">اسم القسم / التصنيف الجديد:</label>
              <input required value={newCatName} onChange={(e)=>setNewCatName(e.target.value)} placeholder="مثال: دورات الأطفال، هندسة برمجيات..." className="w-full px-4 py-3 rounded-xl border border-red-200 dark:border-red-800 outline-none focus:ring-2 focus:ring-red-500 dark:bg-red-900/40" />
            </div>
            <div className="flex items-end">
              <button type="submit" className="px-8 py-3 bg-red-600 text-white font-bold rounded-xl shadow-md hover:bg-red-700">إنشاء التصنيف</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {categories.map(cat => {
        const categoryItems = teachers.filter(t => t.category === cat.id);
        const IconComp = ICONS[cat.icon] || Grid;

        return (
          <div key={cat.id} className={`p-6 rounded-3xl border ${cat.border} dark:border-gray-800 ${cat.bg} shadow-sm overflow-hidden relative group`}>
            
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 pb-4 border-b border-black/5 dark:border-white/5 gap-4">
               <div className="flex items-center gap-4 flex-1">
                 <div className={`p-3 rounded-xl bg-white dark:bg-gray-800 shadow-sm ${cat.color}`}>
                   <IconComp className="w-6 h-6" />
                 </div>
                 {editingCatId === cat.id ? (
                   <div className="flex items-center gap-2 flex-1 max-w-sm">
                     <input value={editingCatName} onChange={(e)=>setEditingCatName(e.target.value)} className="w-full px-3 py-1.5 rounded-lg border outline-none bg-white dark:bg-gray-900" />
                     <button onClick={()=>handleUpdateCategory(cat.id)} className="text-white bg-green-500 p-2 rounded-lg"><CheckCircle className="w-4 h-4"/></button>
                     <button onClick={()=>setEditingCatId(null)} className="text-gray-500 bg-gray-200 p-2 rounded-lg"><X className="w-4 h-4"/></button>
                   </div>
                 ) : (
                   <div className="flex-1 flex items-center gap-3">
                     <h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        {cat.label}
                        <button onClick={() => {setEditingCatId(cat.id); setEditingCatName(cat.label);}} className="text-gray-400 hover:text-purple-500 transition opacity-0 group-hover:opacity-100"><Edit3 className="w-4 h-4" /></button>
                     </h3>
                     <p className="text-sm text-gray-500 dark:text-gray-400 bg-black/5 px-2 py-0.5 rounded-md hidden md:block">{categoryItems.length} عناصر مسجلة</p>
                   </div>
                 )}
               </div>
               
               <div className="flex gap-2">
                 {addingToCategory !== cat.id && (
                   <button 
                     onClick={() => {
                       setAddingToCategory(cat.id);
                       setEditingTeacherId(null);
                       setNewTeacher({ name: "", subject: "", image: "", isFeatured: false, groups: [] });
                       setNewGroup({ grade: "", time: "", price: 100 });
                     }}
                     className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 hover:scale-105 text-gray-900 dark:text-white rounded-xl font-bold shadow-sm transition-all"
                   >
                     <Plus className="w-4 h-4" /> إضافة عنصر للقسم
                   </button>
                 )}
                 <button onClick={() => handleDeleteCategory(cat.id)} className="p-2 bg-white text-red-500 hover:bg-red-500 hover:text-white transition rounded-xl shadow-sm"><Trash2 className="w-5 h-5"/></button>
               </div>
            </div>

            <AnimatePresence>
              {addingToCategory === cat.id && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: "auto" }} 
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-white dark:bg-gray-900 p-6 rounded-2xl mb-8 shadow-inner border border-gray-200 dark:border-gray-700"
                >
                  <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-100 dark:border-gray-800">
                     <h4 className="font-bold flex items-center gap-2 text-gray-800 dark:text-gray-200">
                        {editingTeacherId ? <Edit3 className="w-4 h-4 text-blue-500" /> : <UserPlus className="w-4 h-4" />} 
                        {editingTeacherId ? "تعديل بيانات العنصر" : `إضافة إلى ${cat.label}`}
                     </h4>
                     <button onClick={() => { setAddingToCategory(null); setEditingTeacherId(null); }} className="text-gray-400 hover:text-red-500 bg-gray-50 hover:bg-red-50 dark:bg-gray-800 p-1.5 rounded-lg"><X className="w-4 h-4" /></button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div>
                      <label className="block text-sm font-semibold mb-1">اسم المحاضر</label>
                      <input required value={newTeacher.name} onChange={(e)=>setNewTeacher({...newTeacher, name:e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-purple-500 dark:bg-gray-800 text-sm" placeholder="أ. أحمد..." />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-1">الكورس / المادة</label>
                      <input required value={newTeacher.subject} onChange={(e)=>setNewTeacher({...newTeacher, subject:e.target.value})} className="w-full px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-purple-500 dark:bg-gray-800 text-sm" placeholder="اسم الكورس..." />
                    </div>
                    <div className="lg:col-span-1">
                      <label className="block text-sm font-semibold mb-1">الصورة (رابط أو ملف)</label>
                      <div 
                        className="relative flex items-center justify-center p-2 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleImageUpload}
                      >
                         {newTeacher.image && newTeacher.image.length > 5 ? (
                            <div className="flex gap-2 items-center w-full overflow-hidden">
                               <img src={newTeacher.image} className="w-8 h-8 rounded-md bg-white object-cover shrink-0" />
                               <input type="text" value={newTeacher.image} onChange={(e)=>setNewTeacher({...newTeacher, image:e.target.value})} className="flex-1 bg-transparent border-none outline-none text-[10px] truncate dark:text-gray-300" />
                               <button onClick={()=>setNewTeacher({...newTeacher, image:""})} className="text-red-500 font-bold text-xs px-1 hover:scale-110">مسح</button>
                            </div>
                         ) : (
                            <div className="flex w-full items-center gap-2 px-1">
                               <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id={`fUploadCat-${cat.id}`} />
                               <button onClick={()=>document.getElementById(`fUploadCat-${cat.id}`).click()} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-md text-[10px] font-bold whitespace-nowrap shrink-0">رفع</button>
                               <input type="url" value={newTeacher.image} onChange={(e)=>setNewTeacher({...newTeacher, image:e.target.value})} className="w-full bg-transparent border-none outline-none text-[10px] dark:text-gray-300" placeholder="رابط اختياري" />
                            </div>
                         )}
                      </div>
                    </div>
                    
                    <div className="lg:col-span-3 flex items-center gap-3 bg-gray-50 dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer w-max" onClick={() => setNewTeacher({...newTeacher, isFeatured: !newTeacher.isFeatured})}>
                      <div className={`w-5 h-5 rounded flex items-center justify-center transition-colors ${newTeacher.isFeatured ? 'bg-amber-500 text-white' : 'bg-white dark:bg-gray-600 border border-gray-300 dark:border-gray-500'}`}>
                         {newTeacher.isFeatured && <CheckCircle className="w-3 h-3" />}
                      </div>
                      <span className="text-sm font-bold text-gray-700 dark:text-gray-300">عرض في القسم البارز بالرئيسية</span>
                    </div>

                    {/* Quick Group Addition */}
                    <div className="lg:col-span-3 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200 dark:border-gray-700 mt-2">
                       <h5 className="font-bold text-sm mb-3">مواعيد هذا الكورس/المعلم:</h5>
                       <div className="flex flex-col md:flex-row gap-3 mb-4">
                         <input value={newGroup.grade} onChange={(e)=>setNewGroup({...newGroup, grade:e.target.value})} className="flex-1 px-3 py-2 rounded-lg border dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-sm" placeholder="اسم المجموعة / المرحلة" />
                         <input value={newGroup.time} onChange={(e)=>setNewGroup({...newGroup, time:e.target.value})} className="flex-1 px-3 py-2 rounded-lg border dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-sm" placeholder="الميعاد (مثال: الأحد 5م)" />
                         <input type="number" value={newGroup.price} onChange={(e)=>setNewGroup({...newGroup, price:e.target.value})} className="w-24 px-3 py-2 rounded-lg border dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-sm text-left" dir="ltr" placeholder="السعر" />
                         <button onClick={handleAddGroupToNewTeacher} className="px-4 py-2 bg-purple-500 text-white rounded-lg text-sm font-bold flex shrink-0 items-center gap-1 hover:bg-purple-600"><Plus className="w-4 h-4"/> إضافة ميعاد</button>
                       </div>
                       
                       <div className="flex flex-wrap gap-2">
                         {newTeacher.groups.map(g => (
                           <div key={g.id} className="flex items-center gap-2 bg-white dark:bg-gray-700 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 text-xs shadow-sm">
                             <strong>{g.grade}</strong> | <span className="text-gray-500">{g.time}</span> | <span className="text-green-600 font-mono">{g.price}EGP</span>
                             <X className="w-3 h-3 text-red-500 cursor-pointer hover:scale-125" onClick={()=>handleRemoveGroupFromNewTeacher(g.id)} />
                           </div>
                         ))}
                       </div>
                    </div>

                    <button onClick={handleSaveItem} className={`lg:col-span-3 py-3 text-white font-bold rounded-xl mt-2 hover:opacity-90 transition ${editingTeacherId ? 'bg-blue-600' : 'bg-gray-900 dark:bg-white dark:text-gray-900'}`}>
                      {editingTeacherId ? "حفظ التعديلات" : "حفظ وإنشاء العنصر"}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* List category items */}
            {categoryItems.length === 0 ? (
              <div className="text-center py-6 text-gray-500 dark:text-gray-400 bg-white/50 dark:bg-gray-900/50 rounded-2xl">
                 لم يتم إضافة أي بيانات لهذا القسم
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categoryItems.map(item => (
                  <div key={item.id} className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 flex flex-col gap-3 group/card relative">
                    {item.isFeatured && (
                      <span className="absolute top-2 left-2 bg-amber-100 text-amber-700 text-[10px] px-1.5 rounded font-bold border border-amber-200 flex items-center gap-1 z-10"><Star className="w-2.5 h-2.5 fill-amber-500" /> بارز</span>
                    )}
                    <div className="flex items-center gap-3 pr-2">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 shrink-0">
                        {item.image && (item.image.startsWith('http') || item.image.startsWith('/') || item.image.startsWith('data:')) ? (
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <span>{item.image || "🎓"}</span>
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-sm truncate">{item.name}</h4>
                        <p className="text-xs text-gray-500 truncate">{item.subject}</p>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 dark:bg-gray-800/50 p-2 rounded-lg">
                      <p className="text-[10px] font-bold text-gray-400 mb-1">المواعيد ({item.groups?.length || 0})</p>
                      <div className="max-h-20 overflow-y-auto space-y-1 pr-1">
                        {item.groups && item.groups.map(g => (
                          <div key={g.id} className="text-[10px] flex justify-between">
                            <span className="font-medium truncate">{g.grade}</span>
                            <span className="text-green-600 font-mono" dir="ltr">{g.price}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="absolute bottom-4 left-4 flex gap-1 opacity-0 group-hover/card:opacity-100 transition">
                      <button onClick={() => handleEditItem(item)} className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/40 rounded-md bg-white/80 dark:bg-gray-900/80 shadow-sm border border-blue-100 dark:border-blue-900/30 backdrop-blur-sm">
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(item.id, item.name)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/40 rounded-md bg-white/80 dark:bg-gray-900/80 shadow-sm border border-red-100 dark:border-red-900/30 backdrop-blur-sm">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
          </div>
        )
      })}

    </motion.div>
  );
}
