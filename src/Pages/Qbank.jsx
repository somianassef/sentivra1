import React, { useState, useEffect } from 'react';

export default function QBank({ lang = 'en', role = 'student' }) {
  // 1. الأسئلة الإفتراضية لبنك الأسئلة
  const defaultQuestions = [
    {
      id: 1,
      subjectId: 'cs101',
      subjectNameEn: 'Computer Science Fundamentals',
      subjectNameAr: 'أساسيات علوم الحاسب',
      questionEn: 'What is the time complexity of searching in a balanced Binary Search Tree (BST)?',
      questionAr: 'ما هي التعقيد الزمني (Time Complexity) للبحث في شجرة البحث الثنائية المتوازنة (BST)؟',
      optionsEn: ['O(1)', 'O(n)', 'O(log n)', 'O(n^2)'],
      optionsAr: ['O(1)', 'O(n)', 'O(log n)', 'O(n^2)'],
      correctIndex: 2,
      explanationEn: 'In a balanced BST, the height of the tree is log(n), making search operations take O(log n) time.',
      explanationAr: 'في شجرة البحث الثنائية المتوازنة يكون ارتفاع الشجرة log(n)، مما يجعل عملية البحث تستغرق وقت O(log n).'
    },
    {
      id: 2,
      subjectId: 'cs101',
      subjectNameEn: 'Computer Science Fundamentals',
      subjectNameAr: 'أساسيات علوم الحاسب',
      questionEn: 'Which data structure follows the LIFO (Last In First Out) principle?',
      questionAr: 'أي من هياكل البيانات التالية يتبع مبدأ LIFO (الداخل أخيراً يخرج أولاً)؟',
      optionsEn: ['Queue', 'Stack', 'Array', 'Linked List'],
      optionsAr: ['الطابور (Queue)', 'المكدس (Stack)', 'المصفوفة (Array)', 'القائمة القابلة للربط (Linked List)'],
      correctIndex: 1,
      explanationEn: 'Stack operates on Last In First Out (LIFO) order.',
      explanationAr: 'المكدس (Stack) يعمل بنظام الداخل أخيراً يخرج أولاً (LIFO).'
    },
    {
      id: 3,
      subjectId: 'math201',
      subjectNameEn: 'Linear Algebra & Calculus',
      subjectNameAr: 'الجبر الخطي والتفاضل',
      questionEn: 'What is the determinant of an Identity Matrix of size 3x3?',
      questionAr: 'ما هو محدد (Determinant) مصفوفة الوحدة ذات الحجم 3x3؟',
      optionsEn: ['0', '1', '3', 'Undefined'],
      optionsAr: ['0', '1', '3', 'غير معرف'],
      correctIndex: 1,
      explanationEn: 'The determinant of any identity matrix is always equal to 1.',
      explanationAr: 'محدد مصفوفة الوحدة دائماً يساوي 1 بغض النظر عن حجمها.'
    }
  ];

  // 2. تحميل البيانات من LocalStorage
  const [questions, setQuestions] = useState(() => {
    const saved = localStorage.getItem('sentivra_qbank_questions');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Error loading qbank data", e);
      }
    }
    return defaultQuestions;
  });

  // مزامنة الأسئلة مع LocalStorage
  useEffect(() => {
    localStorage.setItem('sentivra_qbank_questions', JSON.stringify(questions));
  }, [questions]);

  // الحالات الفردية للاختبار والفلترة
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [mode, setMode] = useState('practice'); // 'practice' | 'exam'
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [isExamFinished, setIsExamFinished] = useState(false);
  const [timer, setTimer] = useState(300); // 5 دقائق للاختبار
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // حالات نافذة إضافة سؤال (الأدمن)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [newSubject, setNewSubject] = useState('cs101');
  const [newOpt1, setNewOpt1] = useState('');
  const [newOpt2, setNewOpt2] = useState('');
  const [newOpt3, setNewOpt3] = useState('');
  const [newOpt4, setNewOpt4] = useState('');
  const [correctOptIndex, setCorrectOptIndex] = useState(0);
  const [newExplanation, setNewExplanation] = useState('');

  // فلترة الأسئلة
  const filteredQuestions = selectedSubject === 'all'
    ? questions
    : questions.filter(q => q.subjectId === selectedSubject);

  const currentQ = filteredQuestions[currentIndex];

  // عداد الوقت لوضع Exam Mode
  useEffect(() => {
    let interval = null;
    if (mode === 'exam' && isTimerRunning && timer > 0 && !isExamFinished) {
      interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
    } else if (timer === 0 && mode === 'exam') {
      setIsExamFinished(true);
      setIsTimerRunning(false);
    }
    return () => clearInterval(interval);
  }, [mode, isTimerRunning, timer, isExamFinished]);

  // تغيير الوضع
  const handleStartExam = () => {
    setMode('exam');
    setTimer(filteredQuestions.length * 60); // 1 دقيقة لكل سؤال
    setIsTimerRunning(true);
    setIsExamFinished(false);
    setSelectedAnswers({});
    setCurrentIndex(0);
  };

  const handleStartPractice = () => {
    setMode('practice');
    setIsTimerRunning(false);
    setIsExamFinished(false);
    setSelectedAnswers({});
    setCurrentIndex(0);
  };

  // اختيار إجابة
  const handleOptionSelect = (optionIdx) => {
    if (isExamFinished && mode === 'exam') return;
    setSelectedAnswers({
      ...selectedAnswers,
      [currentIndex]: optionIdx
    });
  };

  // حساب النتيجة النهائية للاختبار
  const calculateScore = () => {
    let score = 0;
    filteredQuestions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctIndex) {
        score += 1;
      }
    });
    return score;
  };

  // إضافة سؤال جديد (Admin)
  const handleAddQuestionSubmit = (e) => {
    e.preventDefault();
    if (!newQuestion || !newOpt1 || !newOpt2) return;

    const createdQuestion = {
      id: Date.now(),
      subjectId: newSubject,
      subjectNameEn: newSubject === 'cs101' ? 'Computer Science Fundamentals' : 'Linear Algebra & Calculus',
      subjectNameAr: newSubject === 'cs101' ? 'أساسيات علوم الحاسب' : 'الجبر الخطي والتفاضل',
      questionEn: newQuestion,
      questionAr: newQuestion,
      optionsEn: [newOpt1, newOpt2, newOpt3, newOpt4],
      optionsAr: [newOpt1, newOpt2, newOpt3, newOpt4],
      correctIndex: Number(correctOptIndex),
      explanationEn: newExplanation || 'No explanation provided.',
      explanationAr: newExplanation || 'لا يوجد تفسير متاح.'
    };

    const updated = [...questions, createdQuestion];
    setQuestions(updated);
    setIsAddModalOpen(false);
    setNewQuestion('');
    setNewOpt1('');
    setNewOpt2('');
    setNewOpt3('');
    setNewOpt4('');
    setNewExplanation('');
  };

  // تنسيق الوقت (ثواني -> دقائق:ثواني)
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">
            {lang === 'en' ? 'Interactive Question Bank' : 'بنك الأسئلة التفاعلي'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            {lang === 'en' ? 'Test your knowledge with practice questions and simulated exams.' : 'اختبر معلوماتك من خلال الأسئلة التدريبية والاختبارات التفاعلية.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {role === 'admin' && (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2 bg-[#053b36] hover:bg-[#032925] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              {lang === 'en' ? 'Add Question' : 'إضافة سؤال'}
            </button>
          )}

          {/* Mode Switcher */}
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={handleStartPractice}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === 'practice' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {lang === 'en' ? 'Practice Mode' : 'وضع التدريب'}
            </button>
            <button
              onClick={handleStartExam}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                mode === 'exam' ? 'bg-[#053b36] text-white shadow-2xs' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {lang === 'en' ? 'Exam Mode ⏱️' : 'وضع الاختبار ⏱️'}
            </button>
          </div>
        </div>
      </div>

      {/* Control Bar: Filter by Subject & Progress Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-slate-600">{lang === 'en' ? 'Subject Filter:' : 'تصفية حسب المادة:'}</label>
          <select
            value={selectedSubject}
            onChange={(e) => {
              setSelectedSubject(e.target.value);
              setCurrentIndex(0);
              setSelectedAnswers({});
            }}
            className="px-3 py-1.5 border border-slate-200 rounded-xl bg-slate-50 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#053b36]"
          >
            <option value="all">{lang === 'en' ? 'All Subjects' : 'جميع المواد'}</option>
            <option value="cs101">Computer Science (CS101)</option>
            <option value="math201">Linear Algebra (MATH201)</option>
          </select>
        </div>

        {mode === 'exam' && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 bg-red-50 text-red-700 px-3 py-1 rounded-xl border border-red-200 text-xs font-extrabold">
              <span>⏱️ {lang === 'en' ? 'Time Remaining:' : 'الوقت المتبقي:'}</span>
              <span>{formatTime(timer)}</span>
            </div>
          </div>
        )}

        <div className="text-xs font-bold text-slate-500">
          {lang === 'en' ? `Question ${filteredQuestions.length > 0 ? currentIndex + 1 : 0} of ${filteredQuestions.length}` : `السؤال ${filteredQuestions.length > 0 ? currentIndex + 1 : 0} من ${filteredQuestions.length}`}
        </div>
      </div>

      {/* Questions Card / Exam View */}
      {filteredQuestions.length > 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-2xs space-y-6">
          
          {/* Finish Screen in Exam Mode */}
          {mode === 'exam' && isExamFinished ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto text-2xl font-black">
                🏆
              </div>
              <h2 className="text-xl font-black text-slate-800">
                {lang === 'en' ? 'Exam Completed!' : 'تم الانتهاء من الاختبار!'}
              </h2>
              <p className="text-sm font-extrabold text-[#053b36]">
                {lang === 'en'
                  ? `Your Score: ${calculateScore()} / ${filteredQuestions.length} (${Math.round((calculateScore() / filteredQuestions.length) * 100)}%)`
                  : `درجتك: ${calculateScore()} من ${filteredQuestions.length} (${Math.round((calculateScore() / filteredQuestions.length) * 100)}٪)`}
              </p>

              <button
                onClick={handleStartPractice}
                className="px-6 py-2.5 bg-[#053b36] text-white text-xs font-bold rounded-xl hover:bg-[#032925] cursor-pointer"
              >
                {lang === 'en' ? 'Review Answers in Practice Mode' : 'مراجعة الإجابات في وضع التدريب'}
              </button>
            </div>
          ) : (
            <>
              {/* Question Subject & Tag */}
              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {lang === 'en' ? currentQ.subjectNameEn : currentQ.subjectNameAr}
                </span>
                <span className="text-xs font-bold text-slate-400">#Q{currentQ.id}</span>
              </div>

              {/* Question Statement */}
              <h3 className="text-base font-extrabold text-slate-800 leading-relaxed">
                {lang === 'en' ? currentQ.questionEn : currentQ.questionAr}
              </h3>

              {/* Options List */}
              <div className="space-y-3">
                {(lang === 'en' ? currentQ.optionsEn : currentQ.optionsAr).map((opt, optIndex) => {
                  const isSelected = selectedAnswers[currentIndex] === optIndex;
                  const isCorrect = optIndex === currentQ.correctIndex;
                  
                  let optionStyle = "border-slate-200 hover:border-emerald-300 bg-slate-50/50 text-slate-700";

                  if (mode === 'practice' && selectedAnswers[currentIndex] !== undefined) {
                    if (isCorrect) {
                      optionStyle = "border-emerald-500 bg-emerald-50 text-emerald-900 font-extrabold";
                    } else if (isSelected && !isCorrect) {
                      optionStyle = "border-red-400 bg-red-50 text-red-900 font-extrabold";
                    }
                  } else if (isSelected) {
                    optionStyle = "border-[#053b36] bg-[#053b36]/5 text-[#053b36] font-extrabold";
                  }

                  return (
                    <div
                      key={optIndex}
                      onClick={() => handleOptionSelect(optIndex)}
                      className={`p-4 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between ${optionStyle}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-[11px] ${
                          isSelected ? 'bg-[#053b36] text-white' : 'bg-slate-200 text-slate-600'
                        }`}>
                          {String.fromCharCode(65 + optIndex)}
                        </span>
                        <span>{opt}</span>
                      </div>

                      {mode === 'practice' && selectedAnswers[currentIndex] !== undefined && isCorrect && (
                        <span className="text-emerald-700 font-bold text-xs">✓ Correct</span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Explanation Box (Practice Mode Only) */}
              {mode === 'practice' && selectedAnswers[currentIndex] !== undefined && (
                <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-xl space-y-1">
                  <h4 className="text-xs font-extrabold text-[#053b36]">
                    💡 {lang === 'en' ? 'Explanation:' : 'التفسير والشرح:'}
                  </h4>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {lang === 'en' ? currentQ.explanationEn : currentQ.explanationAr}
                  </p>
                </div>
              )}

              {/* Navigation Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <button
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex(prev => prev - 1)}
                  className="px-4 py-2 bg-slate-100 text-slate-600 disabled:opacity-40 text-xs font-bold rounded-xl cursor-pointer"
                >
                  {lang === 'en' ? 'Previous' : 'السابق'}
                </button>

                {currentIndex < filteredQuestions.length - 1 ? (
                  <button
                    onClick={() => setCurrentIndex(prev => prev + 1)}
                    className="px-5 py-2 bg-[#053b36] hover:bg-[#032925] text-white text-xs font-bold rounded-xl cursor-pointer"
                  >
                    {lang === 'en' ? 'Next Question' : 'السؤال التالي'}
                  </button>
                ) : (
                  mode === 'exam' && (
                    <button
                      onClick={() => setIsExamFinished(true)}
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                    >
                      {lang === 'en' ? 'Submit Exam' : 'إنهاء وإرسال الاختبار'}
                    </button>
                  )
                )}
              </div>
            </>
          )}

        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center text-slate-400 text-xs">
          {lang === 'en' ? 'No questions found for the selected filter.' : 'لا توجد أسئلة متاحة للمادة المحددة.'}
        </div>
      )}

      {/* Modal Add Question (Admin Only) */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-100 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800">
                {lang === 'en' ? 'Add New Question' : 'إضافة سؤال جديد لبنك الأسئلة'}
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600 text-sm cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleAddQuestionSubmit} className="space-y-3 text-xs font-medium text-slate-700">
              <div>
                <label className="block mb-1">{lang === 'en' ? 'Target Subject' : 'المادة الموجه لها'}</label>
                <select
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none"
                >
                  <option value="cs101">Computer Science (CS101)</option>
                  <option value="math201">Linear Algebra (MATH201)</option>
                </select>
              </div>

              <div>
                <label className="block mb-1">{lang === 'en' ? 'Question Statement' : 'نص السؤال'}</label>
                <textarea
                  required
                  rows="3"
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder={lang === 'en' ? 'Type question here...' : 'اكتب نص السؤال هنا...'}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:border-[#053b36]"
                />
              </div>

              <div className="space-y-2">
                <label className="block font-bold text-slate-800">{lang === 'en' ? 'Options:' : 'الخيارات:'}</label>
                <input
                  type="text"
                  required
                  placeholder="Option A"
                  value={newOpt1}
                  onChange={(e) => setNewOpt1(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-xl bg-slate-50"
                />
                <input
                  type="text"
                  required
                  placeholder="Option B"
                  value={newOpt2}
                  onChange={(e) => setNewOpt2(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-xl bg-slate-50"
                />
                <input
                  type="text"
                  placeholder="Option C"
                  value={newOpt3}
                  onChange={(e) => setNewOpt3(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-xl bg-slate-50"
                />
                <input
                  type="text"
                  placeholder="Option D"
                  value={newOpt4}
                  onChange={(e) => setNewOpt4(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-xl bg-slate-50"
                />
              </div>

              <div>
                <label className="block mb-1">{lang === 'en' ? 'Correct Option Index' : 'الخيار الصحيح'}</label>
                <select
                  value={correctOptIndex}
                  onChange={(e) => setCorrectOptIndex(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none"
                >
                  <option value={0}>Option A</option>
                  <option value={1}>Option B</option>
                  <option value={2}>Option C</option>
                  <option value={3}>Option D</option>
                </select>
              </div>

              <div>
                <label className="block mb-1">{lang === 'en' ? 'Explanation' : 'تفسير الإجابة (اختياري)'}</label>
                <textarea
                  rows="2"
                  value={newExplanation}
                  onChange={(e) => setNewExplanation(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50 focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 py-2 bg-slate-100 text-slate-600 rounded-xl font-bold cursor-pointer"
                >
                  {lang === 'en' ? 'Cancel' : 'إلغاء'}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-[#053b36] text-white rounded-xl font-bold cursor-pointer"
                >
                  {lang === 'en' ? 'Save Question' : 'حفظ السؤال'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}