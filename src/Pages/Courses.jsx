import React, { useState, useEffect } from 'react';

export default function Courses({ 
  lang, 
  role = "admin", 
  userId = "default_user", 
  coursesList = [], 
  onCreateCourse, 
  onAddMaterial 
}) {
  // Navigation & View States
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('subscribed'); // 'subscribed' | 'all'
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);

  // Modal Control States
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [isMaterialModalOpen, setIsMaterialModalOpen] = useState(false);

  // Form States - Course Creation
  const [courseTitle, setCourseTitle] = useState('');
  const [instructor, setInstructor] = useState('');
  const [category, setCategory] = useState('Medicine');
  const [courseCover, setCourseCover] = useState('');

  // Form States - Material / Lesson Upload
  const [materialTitle, setMaterialTitle] = useState('');
  const [materialType, setMaterialType] = useState('pdf');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [file, setFile] = useState(null);

  // 1. Initializing Subjects State with LocalStorage Sync
  const [subjects, setSubjects] = useState(() => {
    const saved = localStorage.getItem('sentivra_courses_data');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error parsing saved courses", e);
      }
    }
    return coursesList.length > 0 ? coursesList : [];
  });

  useEffect(() => {
    if (coursesList.length > 0 && subjects.length === 0) {
      setSubjects(coursesList);
    }
  }, [coursesList]);

  useEffect(() => {
    localStorage.setItem('sentivra_courses_data', JSON.stringify(subjects));
  }, [subjects]);

  // 2. User Progress State Tracking
  const progressStorageKey = `sentivra_progress_${role}_${userId}`;
  const [completedLessonsMap, setCompletedLessonsMap] = useState(() => {
    const saved = localStorage.getItem(progressStorageKey);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error parsing progress data", e);
      }
    }
    return {};
  });

  useEffect(() => {
    localStorage.setItem(progressStorageKey, JSON.stringify(completedLessonsMap));
  }, [completedLessonsMap, progressStorageKey]);

  // Handlers
  const handleToggleLessonComplete = (lessonId) => {
    setCompletedLessonsMap((prevMap) => ({
      ...prevMap,
      [lessonId]: !prevMap[lessonId]
    }));
  };

  const getSubjectProgress = (subject) => {
    if (!subject) return 0;
    
    let totalLessons = 0;
    let completedLessons = 0;

    // Check direct materials list
    if (subject.materials && subject.materials.length > 0) {
      totalLessons += subject.materials.length;
      subject.materials.forEach(mat => {
        if (completedLessonsMap[mat.id]) completedLessons++;
      });
    }

    // Check chapters lessons list
    if (subject.chapters && subject.chapters.length > 0) {
      subject.chapters.forEach(chap => {
        if (chap.lessons) {
          totalLessons += chap.lessons.length;
          chap.lessons.forEach(les => {
            if (completedLessonsMap[les.id]) completedLessons++;
          });
        }
      });
    }

    return totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  };

  const handleCoverUpload = (e) => {
    const uploadFile = e.target.files[0];
    if (uploadFile) {
      const imageUrl = URL.createObjectURL(uploadFile);
      setCourseCover(imageUrl);
    }
  };

  const handleCourseSubmit = (e) => {
    e.preventDefault();
    if (!courseTitle.trim()) return;

    const defaultCover = 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=400';
    const newCourse = {
      id: courseTitle.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now(),
      title: courseTitle,
      titleEn: courseTitle,
      titleAr: courseTitle,
      instructor: instructor || (role === 'admin' ? 'Admin Upload' : 'Instructor'),
      category: category || 'Interactive Course',
      coverImage: courseCover || defaultCover,
      subscriptionStatus: 'Subscribed',
      materials: [],
      chapters: [
        {
          id: Date.now() + 1,
          titleEn: 'Course Materials & Lessons',
          titleAr: 'محتويات الدروس والملفات',
          lessons: []
        }
      ]
    };

    setSubjects((prev) => [newCourse, ...prev]);

    if (onCreateCourse) {
      onCreateCourse(newCourse);
    }

    setIsCourseModalOpen(false);
    setCourseTitle('');
    setInstructor('');
    setCourseCover('');
  };

  const handleDeleteCourse = (courseId, e) => {
    e.stopPropagation();
    const confirmMsg = lang === 'en'
      ? 'Are you sure you want to delete this course completely?'
      : 'هل أنت تأكد من رغبتك في حذف هذا الكورس بالكامل؟';
    if (window.confirm(confirmMsg)) {
      setSubjects((prev) => prev.filter((sub) => sub.id !== courseId));
      if (selectedSubject && selectedSubject.id === courseId) {
        setSelectedSubject(null);
        setActiveLesson(null);
      }
    }
  };

  const handleMaterialSubmit = (e) => {
    e.preventDefault();
    if ((!materialTitle && !file) || (!selectedCourseId && !selectedSubject)) {
      alert(lang === 'en' ? 'Please complete required fields' : 'يرجى إكمال جميع الحقول المطلوبة');
      return;
    }

    const targetCourseId = selectedCourseId || (selectedSubject ? selectedSubject.id : '');
    const fileUrl = file ? URL.createObjectURL(file) : '';
    const isVideo = file ? file.type.startsWith('video/') : materialType === 'video';
    const cleanTitle = materialTitle.trim() || (file ? file.name.replace(/\.[^/.]+$/, '') : 'Untitled Material');

    const newMaterial = {
      id: Date.now(),
      title: cleanTitle,
      nameEn: cleanTitle,
      nameAr: cleanTitle,
      type: isVideo ? 'VIDEO' : 'PDF',
      courseId: targetCourseId,
      fileUrl: fileUrl,
      duration: isVideo ? 'Video Lecture' : 'PDF Document',
      notesEn: file ? `Uploaded file: ${file.name} (${(file.size / (1024 * 1024)).toFixed(2)} MB)` : 'Course material document',
      notesAr: file ? `الملف المرفوع: ${file.name} (${(file.size / (1024 * 1024)).toFixed(2)} ميجابايت)` : 'مستند علمي مرفق'
    };

    setSubjects((prev) =>
      prev.map((sub) => {
        if (sub.id === targetCourseId) {
          const updatedMaterials = [...(sub.materials || []), newMaterial];
          const updatedChapters = (sub.chapters || []).map((chap) => ({
            ...chap,
            lessons: [...(chap.lessons || []), newMaterial]
          }));
          const updatedSub = {
            ...sub,
            materials: updatedMaterials,
            chapters: updatedChapters.length > 0 ? updatedChapters : [
              {
                id: Date.now() + 1,
                titleEn: 'Course Materials & Lessons',
                titleAr: 'محتويات الدروس والملفات',
                lessons: [newMaterial]
              }
            ]
          };
          if (selectedSubject && selectedSubject.id === targetCourseId) {
            setSelectedSubject(updatedSub);
          }
          return updatedSub;
        }
        return sub;
      })
    );

    if (onAddMaterial) {
      onAddMaterial(newMaterial);
    }

    setIsMaterialModalOpen(false);
    setMaterialTitle('');
    setFile(null);
    setSelectedCourseId('');
  };

  const handleDeleteLesson = (lessonId) => {
    const confirmMsg = lang === 'en'
      ? 'Are you sure you want to delete this lesson?'
      : 'هل أنت متأكد من حذف هذا الدرس؟';
    if (window.confirm(confirmMsg)) {
      setSubjects((prev) =>
        prev.map((sub) => {
          if (selectedSubject && sub.id === selectedSubject.id) {
            const updatedMaterials = (sub.materials || []).filter((m) => m.id !== lessonId);
            const updatedChapters = (sub.chapters || []).map((chap) => ({
              ...chap,
              lessons: (chap.lessons || []).filter((les) => les.id !== lessonId)
            }));
            const updatedSub = { ...sub, materials: updatedMaterials, chapters: updatedChapters };
            setSelectedSubject(updatedSub);
            return updatedSub;
          }
          return sub;
        })
      );
      if (activeLesson && activeLesson.id === lessonId) {
        setActiveLesson(null);
      }
    }
  };

  // Filtered Courses
  const filteredSubjects = subjects.filter((subject) => {
    const title = subject.title || subject.titleEn || subject.titleAr || '';
    const matchesSearch = title.toLowerCase().includes(searchTerm.toLowerCase());
    if (activeTab === 'subscribed') {
      return matchesSearch && subject.subscriptionStatus === 'Subscribed';
    }
    return matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      
      {/* Admin Banner Control */}
      {role === 'admin' && (
        <div className="p-6 bg-[#04332d] text-white rounded-2xl shadow-xs border border-emerald-900/60 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <h3 className="text-base font-bold tracking-wide">
                {lang === 'en' ? 'Admin Management Control' : 'لوحة تحكم إدارة الكورسات'}
              </h3>
            </div>
            <p className="text-xs text-emerald-200/80">
              {lang === 'en'
                ? 'Create new courses, add/delete content, and manage student views.'
                : 'يمكنك إنشاء كورسات، رفع وحذف الفيديوهات والملفات، وتحديد المحتوى المتاح للطلاب.'}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setIsCourseModalOpen(true)}
              className="px-4 py-2 bg-white border border-slate-200 hover:border-emerald-500 hover:text-emerald-700 text-slate-700 text-xs font-bold rounded-xl shadow-2xs transition-all flex items-center gap-2 cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              <span>{lang === 'en' ? 'Create New Course' : 'إضافة كورس جديد'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-200/60">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">
            {lang === 'en' ? 'Courses & Materials' : 'الكورسات والمواد التعليمية'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {lang === 'en'
              ? 'Interactive learning platform: Watch videos, view PDFs, and track progress.'
              : 'منصة تعليمية تفاعلية: شاهد الشروح، استعرض الملفات، وتابع نسبة إنجازك.'}
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={lang === 'en' ? 'Search subjects...' : 'بحث في المواد...'}
            className="w-full bg-white border border-slate-200/80 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-[#053b36] shadow-xs placeholder:text-slate-400"
          />
          <svg className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => { setActiveTab('subscribed'); setSelectedSubject(null); setActiveLesson(null); }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'subscribed'
              ? 'bg-[#053b36] text-white shadow-xs'
              : 'bg-white text-slate-500 hover:bg-slate-100 border border-slate-200/60'
          }`}
        >
          {lang === 'en' ? 'My Enrolled Subjects' : 'المواد المشترك بها'}
        </button>
        <button
          onClick={() => { setActiveTab('all'); setSelectedSubject(null); setActiveLesson(null); }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'all'
              ? 'bg-[#053b36] text-white shadow-xs'
              : 'bg-white text-slate-500 hover:bg-slate-100 border border-slate-200/60'
          }`}
        >
          {lang === 'en' ? 'All Catalog Courses' : 'جميع الكورسات المتاحة'}
        </button>
      </div>

      {/* VIEW 1: Lesson / Media Player */}
      {activeLesson && selectedSubject ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-md p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <button
              onClick={() => setActiveLesson(null)}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer transition-colors"
            >
              ← {lang === 'en' ? 'Back to Subject Content' : 'العودة لدروس المادة'}
            </button>
            <h2 className="text-sm font-extrabold text-[#053b36]">
              {selectedSubject.title || selectedSubject.titleEn || selectedSubject.titleAr}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="aspect-video bg-black rounded-xl overflow-hidden shadow-sm flex items-center justify-center">
                {activeLesson.type === 'video' || activeLesson.type === 'VIDEO' ? (
                  <video controls src={activeLesson.fileUrl} className="w-full h-full object-contain" />
                ) : (
                  <iframe src={activeLesson.fileUrl} title="PDF Document" className="w-full h-full bg-white" />
                )}
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    {activeLesson.title || activeLesson.nameEn || activeLesson.nameAr}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">{activeLesson.duration || activeLesson.type}</p>
                </div>
                <button
                  onClick={() => handleToggleLessonComplete(activeLesson.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                    completedLessonsMap[activeLesson.id]
                      ? 'bg-emerald-100 text-[#053b36] border border-emerald-300'
                      : 'bg-[#053b36] text-white hover:bg-emerald-900'
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>
                    {completedLessonsMap[activeLesson.id]
                      ? (lang === 'en' ? 'Completed' : 'مكتمل')
                      : (lang === 'en' ? 'Mark as Completed' : 'تحديد كـ مكتمل')}
                  </span>
                </button>
              </div>
            </div>

            <div className="bg-slate-50 p-5 rounded-xl border border-slate-200/80 space-y-3">
              <h4 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
                {lang === 'en' ? 'Lesson Info' : 'تفاصيل المحتوى'}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed bg-white p-3.5 rounded-lg border border-slate-200/60 shadow-xs">
                {activeLesson.notesEn || activeLesson.notesAr || (lang === 'en' ? 'No additional notes.' : 'لا توجد ملاحظات إضافية.')}
              </p>
            </div>
          </div>
        </div>
      ) : selectedSubject ? (
        
        /* VIEW 2: Subject Details & Content List */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-4 gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSelectedSubject(null)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold cursor-pointer transition-colors"
              >
                ← {lang === 'en' ? 'Back to Subjects' : 'العودة للمواد'}
              </button>
              <div>
                <h2 className="text-xl font-extrabold text-slate-800">
                  {selectedSubject.title || selectedSubject.titleEn || selectedSubject.titleAr}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">{selectedSubject.instructor}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {role === 'admin' && (
                <button
                  onClick={() => {
                    setSelectedCourseId(selectedSubject.id);
                    setIsMaterialModalOpen(true);
                  }}
                  className="px-3.5 py-2 bg-[#053b36] text-white rounded-xl text-xs font-bold hover:bg-emerald-900 transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                  </svg>
                  <span>{lang === 'en' ? 'Upload Material' : '+ إضافة فيديو أو ملف PDF'}</span>
                </button>
              )}
              <span className="text-xs font-bold bg-emerald-50 text-[#053b36] px-3.5 py-2 rounded-xl border border-emerald-100">
                {getSubjectProgress(selectedSubject)}% {lang === 'en' ? 'Completed' : 'مكتمل'}
              </span>
            </div>
          </div>

          {/* Chapters & Lessons List */}
          <div className="space-y-4">
            {((selectedSubject.chapters && selectedSubject.chapters.length > 0) ? selectedSubject.chapters : [
              { id: 'mats', titleEn: 'Materials List', titleAr: 'قائمة المواد', lessons: selectedSubject.materials || [] }
            ]).map((chapter) => (
              <div key={chapter.id} className="border border-slate-200/70 rounded-xl overflow-hidden shadow-xs">
                <div className="bg-slate-50/90 px-4 py-3 font-bold text-xs text-slate-800 border-b border-slate-200/60 flex justify-between items-center">
                  <span>{chapter.title || chapter.titleEn || chapter.titleAr}</span>
                  <span className="text-[11px] text-slate-400 font-normal">
                    {chapter.lessons ? chapter.lessons.length : 0} {lang === 'en' ? 'items' : 'عناصر'}
                  </span>
                </div>
                <div className="divide-y divide-slate-100">
                  {chapter.lessons && chapter.lessons.length > 0 ? (
                    chapter.lessons.map((lesson) => (
                      <div key={lesson.id} className="px-5 py-3.5 flex items-center justify-between hover:bg-slate-50/80 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#053b36] flex items-center justify-center shrink-0">
                            {lesson.type === 'video' || lesson.type === 'VIDEO' ? (
                              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                              </svg>
                            ) : (
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V7l-5-5H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                              </svg>
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-xs font-bold text-slate-800">
                                {lesson.title || lesson.nameEn || lesson.nameAr}
                              </p>
                              {completedLessonsMap[lesson.id] && (
                                <span className="text-[10px] bg-emerald-100 text-[#053b36] font-bold px-1.5 py-0.5 rounded">
                                  ✓
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400 mt-0.5">{lesson.duration || lesson.type}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setActiveLesson(lesson)}
                            className="px-3.5 py-1.5 bg-[#053b36] text-white text-xs font-bold rounded-lg hover:bg-emerald-900 cursor-pointer transition-colors shadow-xs"
                          >
                            {lang === 'en' ? 'Open Lesson' : 'فتح المحتوى'}
                          </button>
                          {role === 'admin' && (
                            <button
                              onClick={() => handleDeleteLesson(lesson.id)}
                              title={lang === 'en' ? 'Delete Lesson' : 'حذف الدرس'}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-xs text-slate-400">
                      {lang === 'en'
                        ? 'No lessons added yet to this course. Click "Upload Material".'
                        : 'لا توجد دروس أو ملفات مرفوعة في هذا الكورس بعد. اضغط على + إضافة فيديو أو ملف.'}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (

        /* VIEW 3: Courses Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSubjects.length > 0 ? (
            filteredSubjects.map((subject) => {
              const currentProgress = getSubjectProgress(subject);
              return (
                <div
                  key={subject.id}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group relative"
                >
                  <div>
                    {subject.coverImage && (
                      <div className="h-40 relative overflow-hidden bg-slate-900">
                        <img
                          src={subject.coverImage}
                          alt={subject.title || subject.titleEn}
                          className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-3 left-3 flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2.5 py-1 rounded-md shadow-xs bg-emerald-600 text-white">
                            {subject.category || 'Medicine'}
                          </span>
                        </div>
                        {role === 'admin' && (
                          <button
                            onClick={(e) => handleDeleteCourse(subject.id, e)}
                            title={lang === 'en' ? 'Delete Course' : 'حذف الكورس'}
                            className="absolute top-3 right-3 p-2 bg-rose-600/90 hover:bg-rose-700 text-white rounded-xl shadow-md transition-all cursor-pointer backdrop-blur-xs"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>
                    )}

                    <div className="p-6 space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          {!subject.coverImage && (
                            <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                              {subject.category || 'Medicine'}
                            </span>
                          )}
                          <h3 className="text-base font-extrabold text-slate-800 mt-1">
                            {subject.title || subject.titleEn || subject.titleAr}
                          </h3>
                          <p className="text-xs text-slate-400">{subject.instructor}</p>
                        </div>
                      </div>

                      {/* Course Materials Preview */}
                      <div className="pt-3 border-t border-slate-100 space-y-2">
                        <p className="text-xs font-bold text-slate-600">
                          {lang === 'en' ? 'Attached Materials:' : 'المواد المرفقة:'}
                        </p>
                        {subject.materials && subject.materials.length > 0 ? (
                          subject.materials.slice(0, 3).map((mat) => (
                            <a
                              key={mat.id}
                              href={mat.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="flex items-center justify-between p-2 rounded-lg bg-slate-50 hover:bg-emerald-50 border border-slate-100 text-xs text-slate-700 transition-colors"
                            >
                              <span className="font-semibold truncate max-w-[180px]">
                                {mat.title || mat.nameEn || mat.nameAr}
                              </span>
                              <span className="text-[10px] font-bold text-emerald-800 uppercase px-1.5 py-0.5 bg-emerald-100 rounded shrink-0">
                                {mat.type}
                              </span>
                            </a>
                          ))
                        ) : (
                          <p className="text-[11px] text-slate-400 italic">
                            {lang === 'en' ? 'No materials uploaded yet' : 'لا توجد مواد مرفوعة بعد'}
                          </p>
                        )}
                      </div>

                      {/* Progress Bar */}
                      <div className="space-y-1.5 pt-1">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-slate-400">{lang === 'en' ? 'Progress:' : 'نسبة التقدم:'}</span>
                          <span className="text-[#053b36]">{currentProgress}%</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-[#053b36] h-2 rounded-full transition-all duration-500"
                            style={{ width: `${currentProgress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50/80 border-t border-slate-100">
                    <button
                      onClick={() => setSelectedSubject(subject)}
                      className="w-full py-2.5 bg-[#053b36] hover:bg-emerald-900 text-white rounded-xl font-bold text-xs transition-all cursor-pointer shadow-xs"
                    >
                      {lang === 'en' ? 'View & Manage Content' : 'عرض وإدارة الكورس'}
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full bg-white p-12 text-center rounded-2xl border border-slate-200/70 text-slate-400 space-y-3">
              <p className="text-sm font-semibold">
                {lang === 'en' ? 'No courses available yet.' : 'لا توجد كورسات مضافة بعد.'}
              </p>
              {role === 'admin' && (
                <p className="text-xs text-emerald-700 font-bold">
                  {lang === 'en'
                    ? 'Click "Create New Course" above to add your first course.'
                    : 'اضغط على إنشاء كورس جديد بالبنر بالأعلى لإنشاء كورس.'}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Modal 1: Create New Course Modal */}
      {isCourseModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-100 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">
                {lang === 'en' ? 'Create New Course' : 'إنشاء كورس جديد'}
              </h3>
              <button onClick={() => setIsCourseModalOpen(false)} className="text-slate-400 cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleCourseSubmit} className="space-y-4 text-xs font-medium text-slate-700">
              <div>
                <label className="block mb-1">{lang === 'en' ? 'Course Title' : 'عنوان الكورس'}</label>
                <input
                  type="text"
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="e.g. Pharmacology Basics"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block mb-1">{lang === 'en' ? 'Instructor' : 'المحاضر'}</label>
                <input
                  type="text"
                  value={instructor}
                  onChange={(e) => setInstructor(e.target.value)}
                  placeholder="Dr. Ahmed"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none"
                />
              </div>

              <div>
                <label className="block mb-1">{lang === 'en' ? 'Category' : 'القسم'}</label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. Medicine"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none"
                />
              </div>

              <div>
                <label className="block mb-1">{lang === 'en' ? 'Course Cover Image' : 'صورة غلاف الكورس'}</label>
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="file"
                    accept="image/*"
                    id="cover-image-upload"
                    className="hidden"
                    onChange={handleCoverUpload}
                  />
                  <label
                    htmlFor="cover-image-upload"
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl cursor-pointer text-xs font-bold text-slate-700 border border-slate-200 flex-1 text-center"
                  >
                    {lang === 'en' ? 'Choose Cover Image' : 'رفع صورة غلاف من الجهاز'}
                  </label>
                </div>
                <input
                  type="url"
                  value={courseCover}
                  onChange={(e) => setCourseCover(e.target.value)}
                  placeholder={lang === 'en' ? 'Or paste Image URL (https://...)' : 'أو ضع رابط الصورة هنا'}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none"
                />
              </div>

              {courseCover && (
                <div className="h-28 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 relative">
                  <img src={courseCover} alt="Cover Preview" className="w-full h-full object-cover" />
                </div>
              )}

              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCourseModalOpen(false)}
                  className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-xl font-bold cursor-pointer"
                >
                  {lang === 'en' ? 'Cancel' : 'إلغاء'}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-[#053b36] text-white rounded-xl font-bold cursor-pointer"
                >
                  {lang === 'en' ? 'Create' : 'إنشاء'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Upload Material / Lesson Modal */}
      {isMaterialModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-100 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">
                {lang === 'en' ? 'Upload Material to Course' : 'رفع مادة لكورس'}
              </h3>
              <button onClick={() => setIsMaterialModalOpen(false)} className="text-slate-400 cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleMaterialSubmit} className="space-y-4 text-xs font-medium text-slate-700">
              <div>
                <label className="block mb-1">{lang === 'en' ? 'Material Title' : 'عنوان المادة'}</label>
                <input
                  type="text"
                  value={materialTitle}
                  onChange={(e) => setMaterialTitle(e.target.value)}
                  placeholder="e.g. Chapter 1 PDF"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1">{lang === 'en' ? 'Type' : 'النوع'}</label>
                  <select
                    value={materialType}
                    onChange={(e) => setMaterialType(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50"
                  >
                    <option value="pdf">PDF</option>
                    <option value="video">Video</option>
                  </select>
                </div>

                <div>
                  <label className="block mb-1">{lang === 'en' ? 'Select Course' : 'اختر الكورس'}</label>
                  <select
                    value={selectedCourseId || (selectedSubject ? selectedSubject.id : '')}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50"
                    required
                  >
                    <option value="">-- {lang === 'en' ? 'Choose' : 'اختر'} --</option>
                    {subjects.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title || c.titleEn || c.titleAr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block mb-1">{lang === 'en' ? 'Select File' : 'اختر الملف'}</label>
                <input
                  type="file"
                  id="material-file-upload"
                  accept="video/*,.pdf"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-emerald-50 file:text-[#053b36]"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsMaterialModalOpen(false)}
                  className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-xl font-bold cursor-pointer"
                >
                  {lang === 'en' ? 'Cancel' : 'إلغاء'}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-[#053b36] text-white rounded-xl font-bold cursor-pointer"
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