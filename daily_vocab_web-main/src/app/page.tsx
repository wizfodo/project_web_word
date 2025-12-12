'use client';
import React, { useState, useEffect } from 'react';
import { RefreshCw, Play, CheckCircle, Award, User, ChevronLeft } from 'lucide-react';
import Link from 'next/link';

// --- ⚡ คลังรูปภาพด่วน (Direct Links) ---
// ใช้ลิงก์ตรงจาก Unsplash + ปรับขนาดให้เล็ก (w=600) เพื่อให้โหลดไวที่สุด
const FAST_IMAGES: Record<string, string> = {
// Beginner
  "ocean": "https://storage.needpix.com/rsynced_images/sea-1547609_1280.jpg",
  "forest": "https://www.timeforkids.com/wp-content/uploads/2019/09/final-cover-forest.jpg?w=1024",
  "smile": "https://img.freepik.com/premium-photo/handsome-man-png-transparent-happy-smiling-face-portrait_53876-1025546.jpg?semt=ais_hybrid&w=740&q=80",
  "family": "https://cf.ltkcdn.net/family/images/std/200821-800x533r1-family.jpg",
  "create": "https://img-cdn.inc.com/image/upload/f_webp,c_fit,w_1920,q_auto/images/panoramic/getty_537311951_100178.jpg",
  "music": "https://calarts.edu/sites/default/files/2024-11/music.jpg",

  // Intermediate
  "innovation": "https://learn.g2.com/hubfs/innovation%20management.jpg",
  "strategy": "https://www.esade.edu/wp-content/uploads/2025/06/mano-mueve-una-pieza-de-ajedrez-estrategicamente.jpg",
  "collaborate": "https://d34u8crftukxnk.cloudfront.net/slackpress/prod/sites/6/Header_BusinessCollab-1.jpg",
  "diverse": "https://www.americanprogress.org/wp-content/uploads/sites/2/2012/07/diverse_workplace_onpage.jpg",
  "inspire": "https://cdn.langeek.co/photo/46390/original/?type=jpeg",
  "negotiate": "https://www.insidehighered.com/sites/default/files/styles/max_650x650/public/media/GettyImages-1209776844.jpg?itok=P1SWIlM5",

  // Advanced
  "ethereal": "https://i.pinimg.com/originals/11/18/c1/1118c1ece8688c6171709f71f2f47017.jpg",
  "luminescence": "https://www.atlantisbioscience.com/wp-content/uploads/2023/10/atlantisbioscience-article-luminescence-1.jpg",
  "nostalgia": "https://hips.hearstapps.com/hmg-prod/images/hand-holding-instant-photo-picture-frame-on-street-royalty-free-image-1637276609.jpg?crop=1.00xw:1.00xh;0,0&resize=640:*",
  "solitude": "https://www.thepositivepsychologypeople.com/wp-content/uploads/2021/09/tree-3080406_1920-1080x675.jpg",
  "quintessential": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtvsswzoWOjtpCJ6s-mSDCX9zSTfFWgBpJ3g&s",
  "epiphany": "https://cdn.shopify.com/s/files/1/0921/7494/2517/files/epiphany.jpg?v=1749165190",
  "juxtaposition": "https://cdn.contrastly.com/wp-content/uploads/juxtaposition-black-white.jpg",
  "ineffable": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSCcFNQtrdGuHUtZ0Omtnm9WDO2J5pm95rUEw&s"
};

export default function ChallengePage() {
  const [history, setHistory] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [word, setWord] = useState<any>(null);
  const [sentence, setSentence] = useState('');
  const [feedback, setFeedback] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  // 1. ฟังก์ชันดึงคำใหม่
  const fetchWord = async () => {
    setLoading(true);
    setFeedback(null);
    setSentence('');
    try {
      const res = await fetch('http://127.0.0.1:8000/api/word');
      if (!res.ok) throw new Error("Error");
      const data = await res.json();
      
      const newHistory = [...history, data];
      setHistory(newHistory);
      setCurrentIndex(newHistory.length - 1);
      setWord(data);
    } catch (error) { console.error(error); } 
    finally { setLoading(false); }
  };

  // 2. ฟังก์ชันย้อนกลับ
  const handleDoItLater = () => {
    if (currentIndex > 0) {
        const prevIndex = currentIndex - 1;
        setCurrentIndex(prevIndex);
        setWord(history[prevIndex]);
        setFeedback(null);
        setSentence('');
    } else {
        fetchWord();
    }
  };

  useEffect(() => { fetchWord(); }, []);

  const handleSubmit = async () => {
    if (!sentence.trim() || !word) return;
    setChecking(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/validate-sentence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word_text: word?.word || '', sentence })
      });
      const data = await res.json();
      setFeedback(data);
    } catch (error) { alert("Connection Error"); } 
    finally { setChecking(false); }
  };

  const playAudio = () => {
    if (!word?.word) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word.word);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  // ⚡ ฟังก์ชันเลือกรูป (ปรับให้ไวที่สุด)
  const getImageUrl = (k: string) => {
      const key = k.toLowerCase();
      // ถ้ามีในคลัง ใช้เลย! (ไม่ต้องรอโหลด)
      if (FAST_IMAGES[key]) return FAST_IMAGES[key];
      // ถ้าไม่มีจริงๆ ค่อยให้ AI วาด
      return `https://image.pollinations.ai/prompt/minimalist%20illustration%20of%20${key}?width=600&height=600&nologo=true`;
  };

  return (
    <div className="min-h-screen bg-[#8E9F9F] font-sans p-6 flex flex-col items-center justify-center text-[#1A2C2C]">
      
      <nav className="w-full max-w-4xl flex justify-between items-center mb-8 text-white">
        <h1 className="text-2xl font-bold tracking-tight">worddee.ai</h1>
        <div className="flex items-center gap-6 text-sm font-medium">
             <span className="border-b-2 border-white pb-1 cursor-pointer">Word of the Day</span>
             <Link href="/dashboard" className="hover:text-white/80 opacity-90 transition-opacity">My Progress</Link>
             <div className="bg-white text-[#8E9F9F] rounded-full p-1 shadow-sm">
                <User size={20} />
             </div>
        </div>
      </nav>

      <main className="w-full max-w-3xl bg-white rounded-[32px] p-8 md:p-12 shadow-2xl relative overflow-hidden">
        
        <div className="mb-6">
            <h2 className="text-4xl font-serif font-bold text-[#1A2C2C] mb-2">Word of the day</h2>
            <p className="text-gray-500 text-sm">Practice writing a meaningful sentence using today's word.</p>
        </div>

        {loading && !word ? (
           <div className="h-80 flex flex-col items-center justify-center text-gray-400 gap-4">
               <div className="w-12 h-12 border-4 border-gray-200 border-t-[#1A2C2C] rounded-full animate-spin"></div>
               <p className="font-medium animate-pulse">Loading word...</p>
           </div>
        ) : (
          <>
            <div className="flex flex-col md:flex-row gap-6 mb-8 relative">
                 <div className="w-full md:w-48 h-48 bg-gray-100 rounded-2xl overflow-hidden shrink-0 shadow-inner relative group">
                    <img 
                        src={getImageUrl(word.word)} 
                        className="w-full h-full object-cover transition-opacity duration-500"
                        loading="eager" // ⚡ สั่งให้โหลดทันทีไม่ต้องรอ
                    />
                    <button onClick={fetchWord} className="absolute top-2 right-2 bg-white/90 p-2 rounded-full hover:bg-white transition shadow-sm z-10" title="New Word">
                        <RefreshCw size={16} className="text-gray-700"/>
                    </button>
                 </div>
                 
                 <div className="flex-1 border border-gray-100 rounded-2xl p-6 relative bg-gray-50/30">
                    <span className="absolute -top-3 right-4 bg-[#FDE68A] text-[#92400E] px-4 py-1 rounded-full text-xs font-bold shadow-sm uppercase tracking-wide">
                        Level {word.difficulty}
                    </span>

                    <div className="mt-2">
                        <div className="flex items-center gap-3 mb-2">
                            <button onClick={playAudio} className="w-10 h-10 flex items-center justify-center border border-gray-300 rounded-full hover:bg-[#1A2C2C] hover:text-white transition-all group active:scale-95 shadow-sm">
                                <Play size={16} className="fill-current ml-1 text-[#1A2C2C] group-hover:text-white"/>
                            </button>
                            <h3 className="text-3xl font-serif font-bold text-[#1A2C2C]">{word.word}</h3>
                        </div>
                        <p className="text-gray-400 italic mb-4 font-serif text-lg">{word.part_of_speech}</p>
                        <div className="space-y-2">
                            <div>
                                <span className="font-bold text-[#1A2C2C] text-sm block mb-1">Meaning: </span>
                                <span className="text-gray-600 text-sm leading-relaxed">{word.meaning}</span>
                            </div>
                        </div>
                    </div>
                 </div>
            </div>

            <div className="mb-8">
                <textarea
                    value={sentence}
                    onChange={(e) => setSentence(e.target.value)}
                    placeholder={`Compose a sentence using "${word.word}"...`}
                    className="w-full h-24 p-4 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#1A2C2C] focus:ring-1 focus:ring-[#1A2C2C] outline-none text-gray-700 resize-none transition-all placeholder:text-gray-400 text-lg"
                />
            </div>

            <div className="flex justify-between items-center">
                <button 
                    onClick={handleDoItLater}
                    className="px-8 py-3 rounded-full border border-gray-300 text-gray-500 font-bold hover:bg-gray-50 transition-colors hover:text-[#1A2C2C] flex items-center gap-2"
                >
                    {currentIndex > 0 ? <ChevronLeft size={18}/> : null} Do it later
                </button>
                
                <button 
                    onClick={handleSubmit}
                    disabled={checking || !sentence.trim()}
                    className="px-10 py-3 rounded-full bg-[#1A2C2C] text-white font-bold hover:bg-[#2C3E3E] transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed text-lg transform active:scale-95"
                >
                    {checking ? 'Checking...' : 'Submit'}
                </button>
            </div>

            {feedback && (
                <div className="absolute inset-0 bg-white/95 backdrop-blur-md flex items-center justify-center p-6 z-30 animate-in fade-in zoom-in-95 duration-300">
                    <div className="bg-white w-full max-w-lg p-8 rounded-3xl shadow-2xl border border-gray-100 text-center relative">
                        <button onClick={() => setFeedback(null)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-2">✕</button>

                        <h3 className="text-3xl font-serif font-bold text-[#1A2C2C] mb-6">Challenge completed</h3>
                        
                        <div className="flex justify-center gap-3 mb-8">
                            <span className="bg-[#FDE68A] text-[#92400E] px-5 py-2 rounded-full text-sm font-bold shadow-sm">Level {feedback.level}</span>
                            <span className="bg-[#E0E7FF] text-[#3730A3] px-5 py-2 rounded-full text-sm font-bold shadow-sm">Score {feedback.score}</span>
                        </div>

                        <div className="bg-[#ECFDF5] p-6 rounded-2xl border border-green-100 mb-6 text-left shadow-inner">
                             <p className="font-bold text-[#166534] mb-2 flex items-center gap-2 uppercase text-xs tracking-wider">
                                <CheckCircle size={16}/> Grading Feedback
                             </p>
                             <p className="text-[#15803D] text-sm leading-relaxed font-medium">{feedback.suggestion}</p>
                        </div>

                        <div className="mb-8 text-left pl-4 border-l-4 border-gray-200 py-1">
                             <p className="text-xs text-gray-400 uppercase font-bold mb-1">Corrected Sentence</p>
                             <p className="text-gray-700 italic">{feedback.corrected_sentence}</p>
                        </div>

                        <div className="flex gap-4">
                            <button onClick={() => setFeedback(null)} className="flex-1 py-3.5 rounded-full border-2 border-gray-200 font-bold text-gray-600 hover:border-gray-300 hover:bg-gray-50 transition" >
                                Close
                            </button>
                            <Link href="/dashboard" className="flex-1 py-3.5 rounded-full bg-[#1A2C2C] text-white font-bold hover:bg-[#2C3E3E] transition shadow-lg flex items-center justify-center">
                                View my progress
                            </Link>
                        </div>
                    </div>
                </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}