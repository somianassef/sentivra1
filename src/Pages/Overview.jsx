import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Overview({ 
  lang = 'en', 
  userStats = {}, 
  role = "student", 
  adminLogs = [], 
  onAddMaterial, 
  coursesList = [],
  // إحصائيات الأدمن الإفتراضية تبتدئ من 0
  adminStatsData = {
    totalStudents: 0,
    availableCourses: 0,
    questionBankItems: 0,
    platformHealth: '100%'
  },
  // إحصائيات الطالب الإفتراضية تبتدئ من 0
  studentStatsData = {
    enrolledCourses: 0,
    questionsSolved: 0,
    averageAccuracy: 0,
    studyHours: 0
  }
}) {
  const navigate = useNavigate();
  const tasks = userStats?.tasks || [];

  // دالة استخراج وتنسيق الاسم من الإيميل ديناميكياً
  const getUserNameFromEmail = (email) => {
    if (!email) return 'User';
    const namePart = email.split('@')[0]; 
    return namePart
      .replace(/[._-]/g, ' ')
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  // الحصول على الإيميل من userStats أو من localStorage
  const currentUserEmail = userStats?.email || localStorage.getItem('userEmail') || '';
  const displayName = userStats?.name || getUserNameFromEmail(currentUserEmail);

  // حساب نسبة الإنجاز ديناميكياً بناءً على المهام المكتملة
  const completedTasksCount = tasks.filter(t => t.completed).length;
  const totalTasksCount = tasks.length;
  const dynamicWeeklyProgress = totalTasksCount > 0 
    ? Math.round((completedTasksCount / totalTasksCount) * 100) 
    : 0;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [materialTitle, setMaterialTitle] = useState('');
  const [materialType, setMaterialType] = useState('pdf');
  const [selectedCourse, setSelectedCourse] = useState(coursesList[0]?.id || '');
  const [file, setFile] = useState(null);

  const handleMaterialUploadSubmit = (e) => {
    e.preventDefault();
    if (!materialTitle || !file) {
      alert(lang === 'en' ? 'Please fill all fields' : 'برجاء إكمال البيانات وإرفاق الملف');
      return;
    }

    const fileUrl = URL.createObjectURL(file);

    if (onAddMaterial) {
      onAddMaterial({
        id: Date.now(),
        title: materialTitle,
        type: materialType.toUpperCase(),
        courseId: selectedCourse,
        fileUrl: fileUrl
      });
    }

    setIsModalOpen(false);
    setMaterialTitle('');
    setFile(null);
  };

  // إحصائيات الأدمن الديناميكية
  const adminStatsCards = [
    {
      id: 1,
      title: lang === 'en' ? 'Total Registered Students' : 'إجمالي الطلاب المسجلين',
      value: adminStatsData.totalStudents || 0,
      subtext: lang === 'en' ? 'Active Users' : 'مستخدم نشط',
      icon: (
        <svg className="w-5 h-5 text-[#053b36]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
      ),
      bg: 'bg-emerald-50/80'
    },
    {
      id: 2,
      title: lang === 'en' ? 'Available Courses' : 'الكورسات المتاحة',
      value: adminStatsData.availableCourses || 0,
      subtext: lang === 'en' ? 'Published Courses' : 'كورس منشور',
      icon: (
        <svg className="w-5 h-5 text-[#053b36]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
      bg: 'bg-emerald-50/80'
    },
    {
      id: 3,
      title: lang === 'en' ? 'Question Bank Items' : 'بنوك الأسئلة النشطة',
      value: adminStatsData.questionBankItems || 0,
      subtext: lang === 'en' ? 'Questions Bank' : 'سؤال في البنك',
      icon: (
        <svg className="w-5 h-5 text-[#053b36]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 022 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </svg>
      ),
      bg: 'bg-emerald-50/80'
    },
    {
      id: 4,
      title: lang === 'en' ? 'Platform Health' : 'أداء وصحة المنصة',
      value: adminStatsData.platformHealth || '100%',
      subtext: lang === 'en' ? 'System Status' : 'حالة الخوادم',
      icon: (
        <svg className="w-5 h-5 text-[#053b36]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      bg: 'bg-emerald-50/80'
    }
  ];

  // إحصائيات الطالب الديناميكية
  const studentStatsCards = [
    {
      id: 1,
      title: lang === 'en' ? 'Enrolled Courses' : 'المواد المشترك بها',
      value: userStats?.enrolledCourses || studentStatsData.enrolledCourses || 0,
      subtext: lang === 'en' ? 'Courses Joined' : 'كورس مفعل',
      icon: (
        <svg className="w-5 h-5 text-[#053b36]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
      bg: 'bg-emerald-50/80'
    },
    {
      id: 2,
      title: lang === 'en' ? 'Questions Solved' : 'الأسئلة المحلولة',
      value: userStats?.questionsSolved || studentStatsData.questionsSolved || 0,
      subtext: lang === 'en' ? 'Solved Questions' : 'سؤال تم حله',
      icon: (
        <svg className="w-5 h-5 text-[#053b36]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      bg: 'bg-emerald-50/80'
    },
    {
      id: 3,
      title: lang === 'en' ? 'Average Accuracy' : 'متوسط الدقة',
      value: `${userStats?.averageAccuracy || studentStatsData.averageAccuracy || 0}%`,
      subtext: lang === 'en' ? 'Performance' : 'نسبة الإجابات الصحيحة',
      icon: (
        <svg className="w-5 h-5 text-[#053b36]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      ),
      bg: 'bg-emerald-50/80'
    },
    {
      id: 4,
      title: lang === 'en' ? 'Study Hours' : 'ساعات المذاكرة',
      value: `${userStats?.studyHours || studentStatsData.studyHours || 0} hrs`,
      subtext: lang === 'en' ? 'Time Spent' : 'ساعة تعلم',
      icon: (
        <svg className="w-5 h-5 text-[#053b36]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      bg: 'bg-emerald-50/80'
    }
  ];

  const currentCards = role === 'admin' ? adminStatsCards : studentStatsCards;

  return (
    <div className="space-y-6 max-w-7xl mx-auto" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      
      {/* 1. Student Welcome Banner (ديناميكي بحسب المستخدم) */}
      {role === 'student' && (
        <div className="p-5 md:p-6 bg-[#04332d] text-white rounded-2xl shadow-xs border border-emerald-900/60 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="space-y-1.5 z-10 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-extrabold uppercase tracking-wider">
              {lang === 'en' ? 'STUDENT PORTAL' : 'بوابة الطالب'}
            </div>

            <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
              {lang === 'en' ? `Welcome back, ${displayName}!` : `أهلاً بك مجدداً، ${displayName}!`}
            </h1>

            <p className="text-xs text-emerald-100/80 leading-relaxed">
              {lang === 'en' 
                ? `You have completed ${dynamicWeeklyProgress}% of your weekly goal. Keep up the great work!` 
                : `لقد أكملت ${dynamicWeeklyProgress}٪ من هدفك الأسبوعي. واصل الأداء المتميز!`}
            </p>
          </div>

          <div className="z-10 shrink-0">
            <button 
              onClick={() => navigate('/qbank')}
              className="px-5 py-2.5 bg-white hover:bg-emerald-50 text-[#04332d] rounded-xl font-extrabold text-xs transition-all shadow-xs active:scale-95 cursor-pointer border border-emerald-100"
            >
              {lang === 'en' ? 'Resume Practice' : 'استئناف التدريب'}
            </button>
          </div>
        </div>
      )}

      {/* Admin Banner */}
      {role === 'admin' && (
        <div className="p-6 bg-[#04332d] text-white rounded-2xl shadow-xs border border-emerald-900/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <h3 className="text-base font-bold tracking-wide">
                {lang === "en" ? "Admin Management Control" : "لوحة تحكم إدارة المنصة"}
              </h3>
            </div>
            <p className="text-xs text-emerald-200/80">
              {lang === "en" 
                ? "Upload new courses, question banks, or study materials to the platform." 
                : "يمكنك رفع كورسات جديدة، بنوك أسئلة، أو مواد دراسية جديدة للمنصة."}
            </p>
          </div>
          
          <div className="flex items-center gap-3 shrink-0">
            <button 
              onClick={() => setIsModalOpen(true)}
              className="px-4 py-2 bg-white border border-slate-200 hover:border-emerald-500 hover:text-emerald-700 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all flex items-center gap-2 cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              {lang === "en" ? "Upload Material" : "رفع مواد دراسية"}
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200/60">
        <h1 className="text-2xl font-black text-slate-800 tracking-tight">
          {lang === 'en' ? 'Dashboard Overview' : 'اللوحة الرئيسية'}
        </h1>
      </div>

      {/* Stats Cards Grid - ديناميكي بالكامل ويبدأ من 0 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {currentCards.map((stat) => (
          <div key={stat.id} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                {stat.icon}
              </div>
              <span className="text-[11px] font-bold text-slate-400">{stat.subtext}</span>
            </div>
            <div>
              <h3 className="text-2xl font-extrabold text-slate-800">{stat.value}</h3>
              <p className="text-xs font-bold text-slate-500 mt-1">{stat.title}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Live Monitor */}
        <div className="lg:col-span-2 space-y-5">
          <h2 className="text-base font-extrabold text-slate-800 tracking-tight">
            {lang === 'en' ? 'System Status & Live Monitor' : 'إدارة المحتوى والكورسات'}
          </h2>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="text-xs font-bold text-slate-700">Recent Updates & Logs</span>
              </div>
              <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md">Live Updates</span>
            </div>

            <div className="space-y-3">
              {adminLogs && adminLogs.length > 0 ? (
                adminLogs.map((log) => (
                  <div 
                    key={log.id} 
                    onClick={() => {
                      if (log.fileUrl && log.fileUrl !== '#') {
                        window.open(log.fileUrl, '_blank');
                      } else {
                        navigate('/courses');
                      }
                    }}
                    className="p-3.5 bg-slate-50 hover:bg-emerald-50/50 transition-all cursor-pointer rounded-xl border border-slate-100 hover:border-emerald-200 flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <span className="p-2 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-800 uppercase">
                        {log.type}
                      </span>
                      <div>
                        <p className="text-xs font-bold text-slate-700 group-hover:text-emerald-800 transition-colors">
                          {log.title}
                        </p>
                        {log.courseId && (
                          <p className="text-[11px] text-slate-400">
                            {lang === 'en' ? `Target: ${log.courseId}` : `المادة: ${log.courseId}`}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-400">{log.time}</span>
                      <svg className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-xs text-slate-400">
                  {lang === 'en' ? 'No recent activity recorded.' : 'لا توجد تحديثات حالية.'}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tasks */}
        <div className="space-y-5">
          <h2 className="text-base font-extrabold text-slate-800 tracking-tight">
            {lang === 'en' ? 'Daily Tasks & Reminders' : 'مهام اليوم والإنتاجية'}
          </h2>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
            <form onSubmit={userStats?.handleAddTask} className="flex gap-2">
              <input
                type="text"
                placeholder={lang === 'en' ? "Add new task..." : "أضف مهمة جديدة..."}
                value={userStats?.newTaskText || ""}
                onChange={(e) => userStats?.setNewTaskText && userStats.setNewTaskText(e.target.value)}
                className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#053b36]"
              />
              <button type="submit" className="px-4 py-2 bg-[#053b36] text-white text-xs font-bold rounded-xl hover:bg-[#032925] cursor-pointer">
                {lang === 'en' ? "Add" : "إضافة"}
              </button>
            </form>

            <div className="space-y-2 max-h-56 overflow-y-auto">
              {tasks.length > 0 ? (
                tasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition-all">
                    <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-700 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={task.completed} 
                        onChange={() => userStats?.toggleTask && userStats.toggleTask(task.id)}
                        className="w-4 h-4 accent-[#053b36] rounded cursor-pointer" 
                      />
                      <span className={task.completed ? "line-through text-slate-400" : ""}>{task.text}</span>
                    </label>
                    <button onClick={() => userStats?.deleteTask && userStats.deleteTask(task.id)} className="text-slate-300 hover:text-red-500 text-xs px-1">✕</button>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-slate-400 text-xs">{lang === 'en' ? "No active tasks today." : "لا توجد مهام مضافة اليوم."}</div>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Modal Upload Material */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-100 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">
                {lang === 'en' ? 'Upload New Material' : 'رفع مادة جديدة'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-sm">✕</button>
            </div>

            <form onSubmit={handleMaterialUploadSubmit} className="space-y-4 text-xs font-medium text-slate-700">
              <div>
                <label className="block mb-1">{lang === 'en' ? 'Material Title' : 'عنوان المادة'}</label>
                <input 
                  type="text" 
                  value={materialTitle}
                  onChange={(e) => setMaterialTitle(e.target.value)}
                  placeholder={lang === 'en' ? 'e.g. Chapter 1 Summary' : 'مثال: ملخص الفصل الأول'}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-[#053b36]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">{lang === 'en' ? 'Type' : 'النوع'}</label>
                  <select 
                    value={materialType} 
                    onChange={(e) => setMaterialType(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none"
                  >
                    <option value="pdf">PDF Document</option>
                    <option value="video">Video Lecture</option>
                  </select>
                </div>

                <div>
                  <label className="block mb-1">{lang === 'en' ? 'Target Course' : 'الكورس الموجه له'}</label>
                  <select 
                    value={selectedCourse} 
                    onChange={(e) => setSelectedCourse(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none"
                  >
                    {coursesList.map((course) => (
                      <option key={course.id} value={course.id}>{course.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block mb-1">{lang === 'en' ? 'Select File' : 'اختر الملف'}</label>
                <input 
                  type="file" 
                  accept={materialType === 'pdf' ? '.pdf' : 'video/*'}
                  onChange={(e) => setFile(e.target.files[0])}
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-[#053b36]"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-xl font-bold"
                >
                  {lang === 'en' ? 'Cancel' : 'إلغاء'}
                </button>
                <button 
                  type="submit" 
                  className="flex-1 py-2 bg-[#053b36] text-white rounded-xl font-bold"
                >
                  {lang === 'en' ? 'Upload' : 'رفع'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}