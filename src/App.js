import React, { useState } from 'react';
import axios from 'axios';
import VoiceRecorder from './VoiceRecorder';
import { Code2, Sparkles, Copy, Check, Mic } from 'lucide-react';

// --- CONFIGURATION ---
const API_URL = "http://127.0.0.1:8000/voice-to-code";

const LANGUAGES = [
  { code: "auto", name: "Auto-detect" },
  { code: "hi", name: "Hindi (हिंदी)" },
  { code: "ta", name: "Tamil (தமிழ்)" },
  { code: "te", name: "Telugu (తెలుగు)" },
  { code: "bn", name: "Bengali (বাংলা)" },
  { code: "mr", name: "Marathi (मराठी)" },
  { code: "gu", name: "Gujarati (ગુજરાતી)" },
  { code: "kn", name: "Kannada (ಕನ್ನಡ)" },
  { code: "ml", name: "Malayalam (മലയാളം)" },
  { code: "pa", name: "Punjabi (ਪੰਜਾਬੀ)" },
  { code: "as", name: "Assamese (অসমীয়া)" },
  { code: "or", name: "Odia (ଓଡ଼ିଆ)" },
  { code: "ur", name: "Urdu (اردو)" },
  { code: "ne", name: "Nepali (नेपाली)" },
];

function App() {
  const [sourceLang, setSourceLang] = useState('auto');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleAudioStop = async (audioBlob) => {
    setLoading(true);
    setResult(null);
    setCopied(false);

    const formData = new FormData();
    formData.append('file', audioBlob, 'recording.webm');
    formData.append('source_lang', sourceLang);

    try {
      const response = await axios.post(API_URL, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(response.data);
    } catch (error) {
      console.error("API Error:", error);
      alert("Failed to connect to backend. Ensure Python server is running on port 8000!");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (result?.refined_prompt) {
      navigator.clipboard.writeText(result.refined_prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex flex-col items-center font-sans text-white">
      
      {/* Navbar */}
      <nav className="w-full bg-black/30 backdrop-blur-lg border-b border-white/10 px-6 py-4 shadow-2xl flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-2.5 rounded-xl shadow-lg">
            <Code2 className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Voice-to-Code
            </h1>
            <p className="text-xs text-purple-300/70">Speak. Code. Create.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold bg-purple-500/20 text-purple-300 px-4 py-2 rounded-full border border-purple-400/30">
          <Sparkles className="w-4 h-4" />
          Whisper + Gemini AI
        </div>
      </nav>

      <main className="flex-1 w-full max-w-6xl px-4 py-12 flex flex-col gap-8">
        
        {/* Hero Section */}
        <div className="text-center space-y-3">
          <h2 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent">
            Transform Voice into Code Prompts
          </h2>
          <p className="text-lg text-purple-200/80 max-w-2xl mx-auto">
            Speak in any Indian language. Get AI-refined prompts ready for your favorite coding tools.
          </p>
        </div>

        {/* Language Selector */}
        <div className="max-w-md mx-auto w-full">
          <label className="block text-sm font-semibold text-purple-300 mb-2 text-center">
            <Mic className="w-4 h-4 inline mr-2" />
            Select Your Language
          </label>
          <select 
            value={sourceLang} 
            onChange={(e) => setSourceLang(e.target.value)}
            className="w-full p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-white font-semibold outline-none cursor-pointer transition-all hover:bg-white/15 focus:border-purple-400 focus:ring-2 focus:ring-purple-400/50"
          >
            {LANGUAGES.map(lang => (
              <option key={lang.code} value={lang.code} className="bg-slate-800">
                {lang.name}
              </option>
            ))}
          </select>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Recorder Card */}
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-10 flex flex-col items-center justify-center min-h-[400px] shadow-2xl">
            <VoiceRecorder onAudioSubmit={handleAudioStop} isProcessing={loading} />
          </div>

          {/* Result Card */}
          <div className={`bg-white/5 backdrop-blur-xl rounded-3xl border border-white/10 p-10 flex flex-col min-h-[400px] shadow-2xl transition-all duration-500 ${!result ? 'justify-center items-center' : ''}`}>
            {!result ? (
              <div className="text-center opacity-50">
                <div className="w-16 h-16 bg-purple-500/20 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <Code2 className="w-8 h-8 text-purple-400" />
                </div>
                <p className="text-lg font-medium text-purple-300">Your refined prompt will appear here</p>
                <p className="text-sm text-purple-400/60 mt-2">Ready to copy and paste into any AI coding tool</p>
              </div>
            ) : (
              <div className="w-full h-full flex flex-col justify-between space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
                
                {/* Detected Language Badge */}
                {result.language_name && (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="px-3 py-1 bg-purple-500/30 text-purple-300 rounded-full border border-purple-400/30">
                      Detected: {result.language_name}
                    </span>
                    {result.gemini_used && (
                      <span className="px-3 py-1 bg-green-500/30 text-green-300 rounded-full border border-green-400/30 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Gemini Enhanced
                      </span>
                    )}
                  </div>
                )}

                {/* Spoken Transcription */}
                {result.spoken_transcription && (
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">Spoken ({result.language_name})</span>
                    <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700/50 text-slate-300 text-sm leading-relaxed">
                      {result.spoken_transcription}
                    </div>
                  </div>
                )}

                {/* English Translation */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">English Translation</span>
                  <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700/50 text-slate-300 text-sm leading-relaxed">
                    {result.english_transcription || result.original_transcription}
                  </div>
                </div>

                {/* Refined Prompt */}
                <div className="space-y-2 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-pink-400 uppercase tracking-wider">Refined Coding Prompt</span>
                    <button
                      onClick={copyToClipboard}
                      className="flex items-center gap-2 px-3 py-1.5 bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 rounded-lg transition-all text-xs font-semibold border border-pink-400/30"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  <div className="p-5 bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-xl border border-purple-400/30 text-white text-base leading-relaxed shadow-lg">
                    {result.refined_prompt}
                  </div>
                </div>

                {/* Suggestions */}


                {/* Action Button */}
                <button 
                  onClick={() => setResult(null)}
                  className="w-full py-3 text-sm font-semibold text-purple-300 hover:text-white hover:bg-purple-500/20 rounded-xl transition-all border border-purple-400/30 hover:border-purple-400/50"
                >
                  Record Another Prompt
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer Info */}
        <div className="text-center text-purple-300/50 text-sm mt-8">
          <p>💡 Tip: Speak naturally about what you want to code. AI will refine it for you!</p>
        </div>
      </main>
    </div>
  );
}

export default App;