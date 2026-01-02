import React, { useEffect, useState, useRef } from "react";
import ALL_QUESTIONS from "./questions"
import { shuffleArray, formatTime} from "./utils"

export default function KidsQuizApp() {
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(Array(10).fill(null));
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(10 * 60); // 10 minutes in seconds
  const timerRef = useRef(null);

  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = `@import url('https://fonts.googleapis.com/css2?family=Vazirmatn:wght@100..900&display=swap'); body { font-family: 'Vazirmatn', sans-serif !important; }`;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  useEffect(() => {
    const pick = shuffleArray(ALL_QUESTIONS).slice(0, 10);
    setQuestions(pick);
  }, []);

  useEffect(() => {
    if (started && !finished) {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(timerRef.current);
            setFinished(true);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [started, finished]);

  function startQuiz() {
    const pick = shuffleArray(ALL_QUESTIONS).slice(0, 10);
    setQuestions(pick);
    setAnswers(Array(10).fill(null));
    setIndex(0);
    setTimeLeft(10 * 60);
    setFinished(false);
    setStarted(true);
  }

  function selectOption(optIndex) {
    if (finished) return;
    const next = answers.slice();
    next[index] = optIndex;
    setAnswers(next);
  }

  function goNext() {
    if (index < questions.length - 1) setIndex(index + 1);
    else setFinished(true);
  }

  function goPrev() {
    if (index > 0) setIndex(index - 1);
  }

  function submitQuiz() {
    setFinished(true);
    if (timerRef.current) clearInterval(timerRef.current);
  }

  const correctCount = questions.reduce((acc, q, i) => {
    if (answers[i] === q.answer) return acc + 1;
    return acc;
  }, 0);

  return (
    <div dir="rtl" className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 via-blue-200 to-blue-500 p-6">
      <div className="w-full max-w-3xl bg-white/90 backdrop-blur-md rounded-2xl shadow-xl p-6">
        <header className="flex items-center justify-between mb-4">
          <h1 className="text-l font-bold text-white
             bg-gradient-to-r from-blue-400 to-blue-600   p-3 rounded-full
           shadow-sm
           ransition-transform duration-500 ease-in-out
           hover:scale-102 ">آزمون های آنلاین دانشگاه - یاسمن شهراد</h1>
          <div className="text-right">
            <div className="text-sm">تعداد سوال‌ها: <span className=" font-semibold bg-blue-1">10</span></div>
            <div className="text-sm mt-1">زمان باقی‌مانده:</div>
            <div className="text-lg font-bold mt-1">{formatTime(timeLeft)}</div>
          </div>
        </header>

        {!started && (
          <div className="text-center py-12">
            <p className="mb-6 text-lg text-blue-600 font-bold">به آزمون خوش آمدی! هر بار 10 سوال تصادفی از مجموعه انتخاب می‌شود.</p>
            <button onClick={startQuiz} className="px-8 py-3 rounded-full text-white font-extrabold text-lg shadow-xl bg-gradient-to-r from-blue-400 to-blue-600 hover:scale-105 transition-transform">
              شروع آزمون
            </button>
            <p className="mt-6 text-sm text-gray-600">(بعد از شروع، زمان 10 دقیقه فعال می‌شود)</p>
          </div>
        )}

        {started && !finished && questions.length > 0 && (
          <main>
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm">سوال <span className="font-bold">{index + 1}</span> از {questions.length}</div>
              <div className="flex gap-2">
                {questions.map((_, i) => (
                  <div key={i} className={`w-3 h-3 rounded-full ${i === index ? 'bg-blue-600' : answers[i] != null ? 'bg-green-400' : 'bg-gray-300'}`}></div>
                ))}
              </div>
            </div>

            <div className="bg-blue-100 rounded-xl p-6 mb-4">
              <div className="text-xl font-bold mb-3">{questions[index].question}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {questions[index].options.map((opt, oi) => {
                  const selected = answers[index] === oi;
                  return (
                    <button key={oi} onClick={() => selectOption(oi)} className={`text-right p-3 rounded-lg border-2 ${selected ? 'border-blue-600 bg-blue-50' : 'border-transparent bg-white'} shadow-sm hover:scale-[1.02] transition-transform`}>{opt}</button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <button onClick={goPrev} disabled={index===0} className="px-4 py-2 rounded-full ml-2 text-blue-600 bg-white  border-1 border-blue-600 shadow-sm">قبلی</button>
                <button onClick={goNext} className="px-4 py-2 rounded-full bg-blue-600 text-white shadow-sm">بعدی</button>
              </div>
              <div>
                <button onClick={submitQuiz} className="px-4 py-2 rounded-full bg-red-500 text-white shadow-lg">پایان آزمون</button>
              </div>
            </div>
          </main>
        )}

        {finished && (
          <div className="text-center py-6">
            <div className="mb-4">
              <h2 className="text-3xl text-blue-600 font-extrabold">نتیجه شما</h2>
              <p className="text-xl mt-2">شما به <span className="text-2xl text-blue-600 font-bold">{Math.round((correctCount / questions.length) * 100)}</span>% سوالات پاسخ صحیح داده‌اید.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-right mb-6">
              {questions.map((q, i) => {
                const ok = answers[i] === q.answer;
                return (
                  <div key={i} className={`p-3 rounded-2xl ${ok ? 'bg-green-100 border-green-500' : 'bg-red-100 border-red-500'} border` }>
                    <div className="font-bold mb-1">{i + 1}. {q.question}</div>
                    <div className="text-sm">پاسخ شما: {answers[i] == null ? 'هیچ پاسخی' : q.options[answers[i]]}</div>
                    <div className="text-sm">پاسخ درست: {q.options[q.answer]}</div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-center gap-4">
              <button onClick={startQuiz} className="px-6 py-3 rounded-full bg-blue-600 text-white font-bold hover:scale-105 transition-transform">آزمون دوباره</button>
              <button onClick={() => {
                setStarted(false);
                setFinished(false);
              }} className="px-6 py-3 rounded-full bg-white text-blue-600 border-1 border-blue-600 hover:scale-105 transition-transform">بازگشت به صفحه اصلی</button>
            </div>
          </div>
        )}

        <footer className="mt-6 text-center text-xs text-gray-500">طراحی‌شده برای آزمون های آنلاین دانشگاه تخصصی فناوری های نوین آمل</footer>
      </div>
    </div>
  );
}
