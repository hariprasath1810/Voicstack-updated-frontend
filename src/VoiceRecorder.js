import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Loader2, MicOff } from 'lucide-react';

const VoiceRecorder = ({ onAudioSubmit, isProcessing }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [permissionError, setPermissionError] = useState(false);
  
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startRecording = async () => {
    setPermissionError(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        chunksRef.current = [];
        onAudioSubmit(blob);
      };

      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      
      setRecordingTime(0);
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (err) {
      console.error("Microphone Error:", err);
      setPermissionError(true);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
      clearInterval(timerRef.current);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center justify-center w-full">
      {permissionError && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 text-sm rounded-lg flex items-center animate-bounce">
          <MicOff className="w-4 h-4 mr-2" />
          Please allow microphone access.
        </div>
      )}
      
      <div className="relative group">
        {isRecording && (
          <>
            <div className="absolute -inset-4 bg-red-500/20 rounded-full animate-ping"></div>
            <div className="absolute -inset-8 bg-red-500/10 rounded-full animate-pulse"></div>
          </>
        )}
        <button
          onClick={isRecording ? stopRecording : startRecording}
          disabled={isProcessing}
          className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 transform hover:scale-105 ${
            isProcessing 
              ? 'bg-slate-200 cursor-not-allowed' 
              : isRecording 
                ? 'bg-red-500 hover:bg-red-600 shadow-red-500/30' 
                : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/30'
          }`}
        >
          {isProcessing ? (
            <Loader2 className="w-10 h-10 text-slate-500 animate-spin" />
          ) : isRecording ? (
            <Square className="w-10 h-10 text-white fill-current" />
          ) : (
            <Mic className="w-12 h-12 text-white" />
          )}
        </button>
      </div>

      <div className="mt-6 text-center space-y-2 h-12">
        {isProcessing ? (
          <div className="flex flex-col items-center text-indigo-600">
            <span className="text-lg font-semibold animate-pulse">Translating...</span>
            <span className="text-xs text-slate-400">Running AI Models</span>
          </div>
        ) : isRecording ? (
          <div className="flex flex-col items-center">
            <span className="text-2xl font-mono font-bold text-slate-700">{formatTime(recordingTime)}</span>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <span className="text-lg font-medium text-slate-600">Tap to Speak</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default VoiceRecorder;