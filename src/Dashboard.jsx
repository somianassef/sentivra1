import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";

// Pages
import Overview from "./pages/Overview";
import Courses from "./pages/Courses";
import Qbank from "./pages/Qbank";
import Performance from "./pages/Performance";
import Leaderboard from "./pages/Leaderboard";

export default function Dashboard({ email = "user@example.com", role = "student", onLogout }) {
  const [lang, setLang] = useState("en");

  const toggleLanguage = () => {
    setLang((prev) => (prev === "en" ? "ar" : "en"));
  };

  // دالة تحويل الإيميل لاسم منسق تلقائياً
  const getUserNameFromEmail = (userEmail) => {
    if (!userEmail) return "User";
    const namePart = userEmail.split("@")[0];
    return namePart
      .replace(/[._-]/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  // 1. مصفوفة الكورسات الإفتراضية
  const [coursesList, setCoursesList] = useState([]);

  // 2. مصفوفة السجلات فارغة تماماً عند التشغيل
  const [adminLogs, setAdminLogs] = useState([]);

  // 3. دالة إضافة سجل جديد للـ Admin Logs
  const handleAddLog = (newLog) => {
    const logItem = {
      id: Date.now(),
      title: newLog.title,
      type: newLog.type || 'Course',
      courseId: newLog.courseId || '',
      time: lang === 'en' ? 'Just now' : 'الآن',
      fileUrl: newLog.fileUrl || '#'
    };
    setAdminLogs((prevLogs) => [logItem, ...prevLogs]);
  };

  // 4. دالة رفع متريال جديد لكورس معين
  const handleAddMaterial = (newMaterial) => {
    setCoursesList((prevCourses) =>
      prevCourses.map((course) => {
        if (course.id === newMaterial.courseId) {
          return {
            ...course,
            materials: [...(course.materials || []), newMaterial]
          };
        }
        return course;
      })
    );

    // إضافة السجل تلقائياً
    handleAddLog({
      title: newMaterial.title,
      type: newMaterial.type || 'PDF',
      courseId: newMaterial.courseId,
      fileUrl: newMaterial.fileUrl
    });
  };

  // 5. دالة إضافة كورس جديد
  const handleCreateCourse = (newCourse) => {
    setCoursesList((prev) => [...prev, newCourse]);

    // إضافة السجل تلقائياً
    handleAddLog({
      title: `${lang === 'en' ? 'New Course:' : 'كورس جديد:'} ${newCourse.title}`,
      type: 'Course',
      courseId: newCourse.id,
      fileUrl: '#'
    });
  };

  // قاعدة بيانات بأسماء خاصة (اختيارية)
  const usersDatabase = {
    "admin@sentivra.com": { name: "System Administrator" },
  };

  // تحديد الاسم ديناميكياً: من القاعدة أو مستخرج من الإيميل مباشرة
  const dynamicName = usersDatabase[email]?.name || getUserNameFromEmail(email);

  const [userTasks, setUserTasks] = useState([]);
  const [newTaskText, setNewTaskText] = useState("");

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    setUserTasks([...userTasks, { id: Date.now(), text: newTaskText.trim(), completed: false }]);
    setNewTaskText("");
  };

  const toggleTask = (id) => {
    setUserTasks(userTasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const deleteTask = (id) => {
    setUserTasks(userTasks.filter((t) => t.id !== id));
  };

  const currentUserStats = {
    name: dynamicName,
    email: email,
    tasks: userTasks,
    handleAddTask,
    toggleTask,
    deleteTask,
    newTaskText,
    setNewTaskText
  };

  return (
    <Router>
      <div 
        className="flex h-screen bg-slate-50 text-slate-800 font-sans overflow-hidden" 
        dir={lang === "ar" ? "rtl" : "ltr"}
      >
        <Sidebar lang={lang} />

        <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#f8fafc]">
          {/* Header العلوي يظهر فيه الاسم الديناميكي بناءً على الإيميل */}
          <header className="bg-white border-b border-slate-200/80 px-10 py-5 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
              <span className="text-slate-400">{lang === "en" ? "Welcome back," : "أهلاً بك،"}</span>
              <span className="text-[#053b36] font-extrabold text-base">
                {currentUserStats.name}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={toggleLanguage}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-xs"
              >
                <span>{lang === "en" ? "العربية" : "English"}</span>
              </button>

              <button
                onClick={onLogout}
                className="px-5 py-2 bg-red-50 hover:bg-red-500 text-red-600 hover:text-white rounded-xl text-sm font-bold transition-all border border-red-200 cursor-pointer shadow-xs"
              >
                {lang === "en" ? "Sign Out" : "تسجيل الخروج"}
              </button>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-10">
            <Routes>
              <Route 
                path="/" 
                element={
                  <Overview 
                    lang={lang} 
                    userStats={currentUserStats} 
                    role={role} 
                    adminLogs={adminLogs}
                    onAddMaterial={handleAddMaterial}
                    coursesList={coursesList}
                  />
                } 
              />
              <Route 
                path="/courses" 
                element={
                  <Courses 
                    lang={lang} 
                    role={role} 
                    coursesList={coursesList}
                    onCreateCourse={handleCreateCourse}
                    onAddMaterial={handleAddMaterial}
                  />
                } 
              />
              <Route path="/qbank" element={<Qbank lang={lang} role={role} />} />
              <Route path="/performance" element={<Performance lang={lang} userStats={currentUserStats} />} />
              <Route path="/leaderboard" element={<Leaderboard lang={lang} userStats={currentUserStats} />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}