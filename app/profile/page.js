"use client";

import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

export default function ProfileRedirect() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login");
      } else if (user.role === "student") {
        router.push("/student/profile");
      } else if (user.role === "teacher") {
        router.push("/teacher/profile");
      }
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center"
      >
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
        <p className="text-slate-600 font-medium">جاري التحميل...</p>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-6 text-sm text-indigo-500 hover:underline"
        >
          إذا طال الانتظار، اضغط هنا لإعادة التحميل
        </button>
      </motion.div>
    </div>
  );
}
