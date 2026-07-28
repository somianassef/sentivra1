import React from 'react';

export default function Qbank({ lang, role = "admin" }) {
  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      
      {/* 🚀 بنر إدارة بنوك الأسئلة الخاص بالأدمن فقط */}
      {role === 'admin' && (
        <div className="p-6 bg-[#04332d] text-white rounded-2xl shadow-sm border border-emerald-900 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ffffff] animate-pulse"></span>
              <h3 className="text-base font-bold tracking-wide">
                {lang === "en" ? "Question Bank & Exam Management" : "إدارة بنوك الأسئلة والاختبارات"}
              </h3>
            </div>
            <p className="text-xs text-emerald-200/80">
              {lang === "en" 
                ? "Add new question banks, setup automated quizzes, and update answer keys." 
                : "يمكنك إضافة بنوك أسئلة جديدة، إعداد اختبارات نواتج التعلم، وتعديل إجابات الأسئلة."}
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <input 
              type="file" 
              id="admin-qbank-upload" 
              className="hidden" 
              onChange={(e) => {
                if (e.target.files.length > 0) {
                  alert(lang === "en" ? `Question Bank File Uploaded: ${e.target.files[0].name}` : `تم رفع ملف بنك الأسئلة: ${e.target.files[0].name}`);
                }
              }}
            />
            <label 
              htmlFor="admin-qbank-upload" 
              className="px-6 py-2.5 bg-emerald-400 hover:bg-emerald-300 text-[#053b36] font-extrabold text-xs rounded-xl cursor-pointer transition-all shadow-sm flex items-center gap-2 whitespace-nowrap active:scale-[0.98]"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
              </svg>
              <span>{lang === "en" ? "Upload Question Bank" : "رفع بنك أسئلة جديد"}</span>
            </label>
          </div>
        </div>
      )}

      {/* باقي محتوى صفحة بنك الأسئلة */}
      <h1 className="text-2xl font-bold text-slate-800">
        {lang === 'en' ? 'Question Bank' : 'بنك الأسئلة'}
      </h1>
      {/* ... باقي الكود الخاص بـ Qbank ... */}
    </div>
  );
}