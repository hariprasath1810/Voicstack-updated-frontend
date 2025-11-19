import React, { useState } from 'react';
import axios from 'axios';
import VoiceRecorder from './VoiceRecorder';
import { ArrowRightLeft, Sparkles, Info } from 'lucide-react';

// --- CONFIGURATION ---
const API_URL = "http://127.0.0.1:8000/predict";

const LANGUAGES = [
  { code: "as", name: "Assamese (অসমীয়া)", type: "voice" },
  { code: "bn", name: "Bengali (বাংলা)", type: "voice" },
  { code: "en", name: "English", type: "voice" },
  { code: "gu", name: "Gujarati (ગુજરાતી)", type: "voice" },
  { code: "hi", name: "Hindi (हिंदी)", type: "voice" },
  { code: "kn", name: "Kannada (ಕನ್ನಡ)", type: "voice" },
  { code: "ml", name: "Malayalam (മലയാളം)", type: "voice" },
  { code: "mr", name: "Marathi (मराठी)", type: "voice" },
  { code: "ta", name: "Tamil (தமிழ்)", type: "voice" },
  { code: "te", name: "Telugu (తెలుగు)", type: "voice" },
  { code: "ur", name: "Urdu (اردو)", type: "voice" },
  { code: "brx", name: "Bodo ", type: "text" },
  { code: "doi", name: "Dogri ", type: "text" },
  { code: "ks", name: "Kashmiri ", type: "text" },
  { code: "kok", name: "Konkani ", type: "text" },
  { code: "mai", name: "Maithili ", type: "text" },
  { code: "mni", name: "Manipuri ", type: "text" },
  { code: "ne", name: "Nepali ", type: "text" },
  { code: "or", name: "Odia ", type: "text" },
  { code: "pa", name: "Punjabi ", type: "text" },
  { code: "sa", name: "Sanskrit ", type: "text" },
  { code: "sat", name: "Santali ", type: "text" },
  { code: "sd", name: "Sindhi ", type: "text" }
];

function App() {
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('ta');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSwap = () => {
    const temp = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(temp);
  };

  const handleAudioStop = async (audioBlob) => {
    setLoading(true);
    setResult(null);

    const formData = new FormData();
    formData.append('file', audioBlob, 'recording.webm');
    formData.append('source_lang', sourceLang);
    formData.append('target_lang', targetLang);

    try {
      const response = await axios.post(API_URL, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(response.data);
    } catch (error) {
      console.error("API Error:", error);
      alert("Failed to connect to VaniSetu Backend. Ensure Python server is running!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center font-sans text-slate-800">
      
      {/* Navbar */}
      <nav className="w-full bg-white border-b border-slate-200 px-6 py-4 shadow-sm flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Sparkles className="text-white w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-indigo-900">VaniSetu</h1>
        </div>
        <div className="text-xs font-bold bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full border border-indigo-100">
          AI4Bharat Engine
        </div>
      </nav>

      <main className="flex-1 w-full max-w-4xl px-4 py-8 flex flex-col gap-6">
        
        {/* Language Bar */}
        <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 grid grid-cols-[1fr_auto_1fr] gap-2 items-center">
          
          {/* Source */}
          <div className="relative">
            <label className="absolute -top-2 left-3 bg-white px-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">From</label>
            <select 
              value={sourceLang} 
              onChange={(e) => setSourceLang(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border-transparent focus:border-indigo-500 focus:ring-0 text-slate-700 font-semibold outline-none cursor-pointer transition-colors"
            >
              {LANGUAGES.filter(l => l.type === 'voice').map(lang => (
                <option key={lang.code} value={lang.code}>🎤 {lang.name}</option>
              ))}
            </select>
          </div>

          {/* Swap */}
          <button 
            onClick={handleSwap}
            className="p-2 rounded-full text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
          >
            <ArrowRightLeft className="w-5 h-5" />
          </button>

          {/* Target */}
          <div className="relative">
            <label className="absolute -top-2 right-3 bg-white px-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">To</label>
            <select 
              value={targetLang} 
              onChange={(e) => setTargetLang(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border-transparent focus:border-indigo-500 focus:ring-0 text-slate-700 font-semibold outline-none cursor-pointer transition-colors text-right"
              style={{ textAlignLast: 'right' }}
            >
              {LANGUAGES.map(lang => (
                <option key={lang.code} value={lang.code}>{lang.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Content Area */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Recorder Card */}
          <div className="bg-white rounded-3xl shadow-lg border border-slate-100 p-8 flex flex-col items-center justify-center min-h-[320px]">
            <VoiceRecorder onAudioSubmit={handleAudioStop} isProcessing={loading} />
          </div>

          {/* Result Card */}
          <div className={`bg-white rounded-3xl shadow-lg border border-slate-100 p-8 flex flex-col min-h-[320px] transition-colors duration-500 ${!result ? 'justify-center items-center bg-slate-50/50' : ''}`}>
            {!result ? (
               <div className="text-center opacity-40">
                 <div className="w-12 h-12 bg-slate-200 rounded-full mx-auto mb-3 flex items-center justify-center">
                    <Info className="w-6 h-6 text-slate-400" />
                 </div>
                 <p className="text-sm font-medium text-slate-500">Translation appears here</p>
               </div>
            ) : (
              <div className="w-full h-full flex flex-col justify-between animate-in fade-in slide-in-from-bottom-4 duration-500">
                
                <div className="space-y-4">
                  {/* Source Bubble */}
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase ml-1">Original</span>
                    <div className="mt-1 p-4 bg-slate-50 rounded-2xl rounded-tl-none border border-slate-200 text-slate-700 text-lg">
                      {result.source_text}
                    </div>
                  </div>

                  {/* Target Bubble */}
                  <div>
                    <span className="text-[10px] font-bold text-indigo-500 uppercase ml-1">Translation</span>
                    <div className="mt-1 p-5 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl rounded-tr-none shadow-lg shadow-indigo-500/20 text-white text-xl font-medium">
                      {result.translated_text}
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => setResult(null)}
                  className="mt-6 w-full py-2.5 text-sm font-semibold text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
                >
                  Translate Another
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;