
import React, { useState, useEffect } from 'react';
import { Tab, HistoryItem, ScriptData, SEOData, SpyData } from './types';
import { STYLE_LIBRARY, TAB_TITLES } from './constants';
import { callGemini, parseGeminiJson, fileToBase64 } from './services/geminiService';
import Fireflies from './components/Fireflies';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.HOME);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStatus, setLoadingStatus] = useState('');
  const [progress, setProgress] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  // --- API KEY ---
  const [isKeyValid, setIsKeyValid] = useState<boolean | null>(null);
  const [manualApiKey, setManualApiKey] = useState('');

  // --- ENGINE FIELDS ---
  const [promptInput, setPromptInput] = useState('');
  const [promptCount, setPromptCount] = useState(10);
  const [promptStyle, setPromptStyle] = useState('cinematic');
  const [consistencyMode, setConsistencyMode] = useState('dynamic');
  const [visualAnchor, setVisualAnchor] = useState('');
  const [backgroundAnchor, setBackgroundAnchor] = useState('');
  const [promptOutputLang, setPromptOutputLang] = useState('English');
  const [voiceType, setVoiceType] = useState('off');
  const [shotType, setShotType] = useState('dynamic');
  const [promptOutput, setPromptOutput] = useState('');

  // --- SCRIPTWRITER ---
  const [scriptTopic, setScriptTopic] = useState('');
  const [scriptLang, setScriptLang] = useState('Vietnamese');
  const [scriptTone, setScriptTone] = useState('Logical');
  const [scriptData, setScriptData] = useState<ScriptData | null>(null);

  // --- VIDEO SEO ---
  const [channelName, setChannelName] = useState('');
  const [videoTopic, setVideoTopic] = useState('');
  const [videoLanguage, setVideoLanguage] = useState('Vietnamese');
  const [videoTone, setVideoTone] = useState('seo');
  const [seoData, setSeoData] = useState<SEOData | null>(null);

  // --- THUMBNAIL ---
  const [thumbContext, setThumbContext] = useState('');
  const [thumbStyle, setThumbStyle] = useState('Hyper-realistic');
  const [thumbOutput, setThumbOutput] = useState('');

  // --- TIMELAPSE ---
  const [timeChar, setTimeChar] = useState('');
  const [timelapseMode, setTimelapseMode] = useState('manual');
  const [timeStateA, setTimeStateA] = useState('');
  const [timeStateB, setTimeStateB] = useState('');
  const [timeAction, setTimeAction] = useState('');
  const [batchSteps, setBatchSteps] = useState({ s0: '', s30: '', s50: '', s70: '', s100: '' });
  const [batchImages, setBatchImages] = useState<{ [key: string]: File | null }>({ img0: null, img30: null, img50: null, img70: null, img100: null });
  const [timeOutput, setTimeOutput] = useState('');

  // --- SPY ---
  const [spyInput, setSpyInput] = useState('');
  const [spyData, setSpyData] = useState<SpyData | null>(null);

  useEffect(() => {
    // Load persisted data
    setHistory(JSON.parse(localStorage.getItem('pro_prompt_history_v11') || '[]'));
    setVisualAnchor(localStorage.getItem('pro_prompt_visual_anchor') || '');
    setBackgroundAnchor(localStorage.getItem('pro_prompt_bg_anchor') || '');
    setManualApiKey(localStorage.getItem('pro_prompt_manual_api_key') || '');

    const checkKey = async () => {
      // @ts-ignore
      if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
        // @ts-ignore
        setIsKeyValid(await window.aistudio.hasSelectedApiKey());
      } else {
        setIsKeyValid(!!localStorage.getItem('pro_prompt_manual_api_key'));
      }
    };
    checkKey();
  }, []);

  const saveToHistory = (text: string, type: string) => {
    const newItem = { id: Date.now(), text: text.substring(0, 150), time: new Date().toLocaleTimeString(), type };
    const updated = [newItem, ...history].slice(0, 50);
    setHistory(updated);
    localStorage.setItem('pro_prompt_history_v11', JSON.stringify(updated));
  };

  const showToastMsg = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const copyToClipboard = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => showToastMsg("Đã copy thành công!"));
  };

  const startProgress = (status: string) => {
    setIsLoading(true);
    setLoadingStatus(status);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress(prev => (prev >= 95 ? 95 : prev + Math.floor(Math.random() * 5) + 2));
    }, 400);
    return interval;
  };

  const endProgress = () => {
    setProgress(100);
    setTimeout(() => {
      setIsLoading(false);
      setProgress(0);
      setLoadingStatus('');
    }, 600);
  };

  const wrapApiCall = async (fn: () => Promise<void>) => {
    try {
      await fn();
    } catch (e: any) {
      if (e.message === "MISSING_KEY" || e.message === "INVALID_KEY") {
        setIsKeyValid(false);
        setActiveTab(Tab.SETTINGS);
        showToastMsg("⚠️ API Key chưa hợp lệ! Vui lòng cài đặt lại.");
      } else if (e.message === "RESET_KEY") {
        // @ts-ignore
        if (window.aistudio) window.aistudio.openSelectKey();
      } else {
        showToastMsg("Lỗi: " + e.message);
      }
      setIsLoading(false);
      setProgress(0);
    }
  };

  // --- LOGIC CHÍNH: GENERATE PROMPT 10 CỘT ---
  const handleGenPrompt = () => wrapApiCall(async () => {
    if (!promptInput.trim()) return showToastMsg("Nhập ý tưởng video!");
    const interval = startProgress("Đang tạo kịch bản Visual 10 cột siêu chi tiết...");
    setPromptOutput('');
    const styleObj = STYLE_LIBRARY.find(s => s.value === promptStyle) || STYLE_LIBRARY[0];
    
    // Lưu anchor để dùng sau này
    localStorage.setItem('pro_prompt_visual_anchor', visualAnchor);
    localStorage.setItem('pro_prompt_bg_anchor', backgroundAnchor);

    const diaInstruct = voiceType === 'off' ? 
      `- Column 4 [Voices]: MUST be "Background Sound Only".
       - Column 9 [Dialog]: MUST be empty: "| |".` : 
      `- Column 4 [Voices]: (e.g., "Narrator: (Deep, inviting, ${voiceType} voice)").
       - Column 9 [Dialog]: Use quotes for VIETNAMESE dialogue only.`;

    const prompt = `Act as Pro Video Prompt Engineer (Veo). Task: Convert idea "${promptInput}" into exactly ${promptCount} scenes.
    Style: "${styleObj.prompt}". Shot: ${shotType}. Lang: ${promptOutputLang}.

    **VISUAL DESCRIPTION REQUIREMENTS (Column 2):**
    Each description MUST be a single, dense narrative paragraph (approx 200 words) that integrates:
    1. CHARACTER ANCHOR (Protagonist appearance & aura): "${visualAnchor || 'Compelling protagonist'}".
    2. SCENE ACTION (Specific micro-movements, lighting, events for this scene).
    3. MASTER BACKGROUND (World atmosphere, architecture, setting history): "${backgroundAnchor || 'Epic detailed world'}".

    **TECHNICAL STRUCTURE (10 COLUMNS - PIPE DELIMITED):**
    Scene [N] | [Narrative Visual Paragraph in ${promptOutputLang}] | [Style] | [Voices] | [Shot Type] | [Setting] | [Mood] | [Audio/SFX] | [Dialog] | Subtitles Off

    ${diaInstruct}

    *   Scene 1: Always a "Wide Establishing Shot" to introduce the world.
    *   No "forming" or "emerging". Everything is solid.
    *   Dialogue in Column 9 must be Vietnamese if voice is on.
    *   Output exactly ${promptCount} rows.`;
    
    const res = await callGemini(prompt, false);
    setPromptOutput(res);
    saveToHistory(res, 'Visual Engine');
    clearInterval(interval);
    endProgress();
  });

  const handleGenScript = () => wrapApiCall(async () => {
    if (!scriptTopic.trim()) return showToastMsg("Nhập ý tưởng kịch bản!");
    const interval = startProgress("Đang dệt nên câu chuyện Cinematic...");
    const prompt = `Act as Master Storyteller. Idea: "${scriptTopic}". Lang: ${scriptLang}. Tone: ${scriptTone}. 
    JSON Output: {"character": "Detailed visual description of hero", "background": "Detailed setting description", "script": "Epic narrative with Vietnamese dialogues"}`;
    const res = await callGemini(prompt, true);
    setScriptData(parseGeminiJson<ScriptData>(res));
    clearInterval(interval);
    endProgress();
  });

  const handleGenSEO = () => wrapApiCall(async () => {
    const interval = startProgress("Đang tối ưu metadata SEO...");
    const prompt = `YouTube SEO Expert. Video: "${videoTopic || promptInput}". Channel: "${channelName}". Tone: ${videoTone}. JSON Output: {"title": "...", "description": "...", "hashtags": "..."}`;
    const res = await callGemini(prompt, true);
    setSeoData(parseGeminiJson<SEOData>(res));
    clearInterval(interval);
    endProgress();
  });

  const handleGenThumb = () => wrapApiCall(async () => {
    if (!thumbContext.trim()) return showToastMsg("Nhập bối cảnh thumbnail!");
    const interval = startProgress("Đang thiết kế Thumbnail Masterpiece...");
    const prompt = `Thumbnail Designer. Subject: "${visualAnchor}". Context: "${thumbContext}". Style: "${thumbStyle}". High CTR English prompt.`;
    const res = await callGemini(prompt, false);
    setThumbOutput(res);
    clearInterval(interval);
    endProgress();
  });

  const handleGenSpy = () => wrapApiCall(async () => {
    if (!spyInput.trim()) return showToastMsg("Dán transcript đối thủ!");
    const interval = startProgress("Đang bóc tách bí mật video...");
    const prompt = `Reverse Engineer Expert. Input: "${spyInput}". JSON Output: {"title": "...", "description": "...", "prompts": "...", "script": "...", "strategy": "..."}`;
    const res = await callGemini(prompt, true);
    setSpyData(parseGeminiJson<SpyData>(res));
    clearInterval(interval);
    endProgress();
  });

  const handleGenTimelapse = () => wrapApiCall(async () => {
    const interval = startProgress("Đang tính toán tiến hóa...");
    let parts: any[] = [];
    let promptText = `Timelapse Master. Character: ${timeChar}. Mode: ${timelapseMode}. `;
    if (timelapseMode === 'manual') promptText += `Evolution from ${timeStateA} to ${timeStateB}. Action: ${timeAction}`;
    else if (timelapseMode === 'vision') {
      promptText += "Analyze these frames and write a progressive evolution prompt sequence.";
      parts.push({ text: promptText });
      for (let k in batchImages) if (batchImages[k]) parts.push({ inlineData: { data: await fileToBase64(batchImages[k]!), mimeType: batchImages[k]!.type } });
    }
    const res = await callGemini(parts.length > 0 ? parts : promptText, false);
    setTimeOutput(res);
    clearInterval(interval);
    endProgress();
  });

  return (
    <div className="flex h-screen bg-[#0b0f1a] text-gray-100 overflow-hidden relative">
      <Fireflies />
      
      {/* SIDEBAR */}
      <aside className="w-72 bg-[#111625] border-r border-white/5 flex flex-col z-20 shadow-2xl">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl filter drop-shadow-[0_0_8px_rgba(79,70,229,0.8)]">👑</span>
            <h1 className="text-xl font-black tracking-tighter text-white uppercase italic">ProPrompt</h1>
          </div>
          <span className="text-[9px] bg-indigo-600/20 text-indigo-400 border border-indigo-600/30 px-2 py-0.5 rounded-full font-bold tracking-widest uppercase">Master Edition v11</span>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar">
          {[
            { id: Tab.HOME, icon: '✨', label: 'Visual Engine' },
            { id: Tab.SCRIPT, icon: '📜', label: 'Scriptwriter' },
            { id: Tab.VIDEO, icon: '🚀', label: 'Video SEO' },
            { id: Tab.THUMBNAIL, icon: '🖼️', label: 'Thumbnail Pro' },
            { id: Tab.TIMELAPSE, icon: '⏳', label: 'Timelapse AI' },
            { id: Tab.SPY, icon: '🕵️', label: 'Competitor Spy' },
            { id: Tab.GUIDE, icon: '📘', label: 'Hướng dẫn' },
            { id: Tab.HISTORY, icon: '🕒', label: 'Lịch sử' },
          ].map(item => (
            <button key={item.id} onClick={() => setActiveTab(item.id)} className={`w-full flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all duration-300 ${activeTab === item.id ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/30' : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'}`}>
              <span className="text-lg">{item.icon}</span>
              <span className="font-bold text-sm tracking-tight">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-white/5 bg-black/10">
          <button onClick={() => setActiveTab(Tab.SETTINGS)} className={`w-full flex items-center gap-3 px-5 py-3 rounded-xl transition-all ${activeTab === Tab.SETTINGS ? 'bg-white/10 text-white border border-white/10' : 'text-gray-600 hover:text-white'}`}>
            <span className="text-lg">⚙️</span>
            <span className="font-bold text-xs uppercase tracking-widest">Cài đặt</span>
          </button>
          <div className="mt-4 text-center text-[9px] text-gray-700 font-black uppercase tracking-[0.2em] italic">Developed by [HaVu Pro93]</div>
        </div>
      </aside>

      {/* MAIN VIEW */}
      <main className="flex-1 flex flex-col relative z-10 overflow-hidden">
        <header className="h-16 flex items-center justify-between px-10 border-b border-white/5 backdrop-blur-3xl bg-[#0b0f1a]/60">
          <h2 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.4em]">{TAB_TITLES[activeTab]}</h2>
          <div className="flex items-center gap-6">
            <div className={`flex items-center gap-2 ${isKeyValid === false ? 'text-rose-500' : 'text-emerald-500'}`}>
              <div className={`w-2 h-2 rounded-full ${isKeyValid === false ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500 shadow-[0_0_10px_#10b981]'}`}></div>
              <span className="text-[10px] font-black uppercase tracking-widest">{isKeyValid === false ? 'System Offline' : 'Master Online'}</span>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar pb-60">
          
          {/* VISUAL ENGINE (TAB 1) */}
          {activeTab === Tab.HOME && (
            <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-10 duration-700">
              <section className="bg-[#161b2c] p-10 rounded-[3rem] border border-white/5 shadow-2xl space-y-10">
                <div className="grid grid-cols-3 gap-10">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Số lượng cảnh</label>
                    <input type="number" value={promptCount} onChange={e => setPromptCount(parseInt(e.target.value))} className="w-full bg-[#0b0f1a] border border-white/10 rounded-2xl p-5 text-sm font-black outline-none shadow-inner" />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Loại Shot (Góc quay)</label>
                    <select value={shotType} onChange={e => setShotType(e.target.value)} className="w-full bg-[#0b0f1a] border border-white/10 rounded-2xl p-5 text-sm font-bold outline-none cursor-pointer">
                      <option value="dynamic">🎬 Dynamic Movement</option>
                      <option value="close-up">🔍 Extreme Close-Up</option>
                      <option value="wide-angle">🌍 Ultra Wide Shot</option>
                      <option value="drone">🚁 Drone Panoramic</option>
                    </select>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Style Library</label>
                    <select value={promptStyle} onChange={e => setPromptStyle(e.target.value)} className="w-full bg-[#0b0f1a] border border-white/10 rounded-2xl p-5 text-sm font-bold outline-none cursor-pointer">
                      {STYLE_LIBRARY.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-10">
                  <div className="group space-y-3">
                    <div className="flex justify-between items-center"><label className="text-[10px] font-black text-pink-500 uppercase tracking-[0.2em]">Visual Anchor (Nhân vật)</label><span className="text-[9px] text-gray-600 font-bold">KHÓA NGOẠI HÌNH</span></div>
                    <textarea value={visualAnchor} onChange={e => setVisualAnchor(e.target.value)} placeholder="Tóc, gương mặt, trang phục, phong thái của nhân vật chính..." className="w-full bg-[#0b0f1a] border border-white/10 rounded-3xl p-6 h-32 text-xs outline-none focus:border-pink-500/50" />
                  </div>
                  <div className="group space-y-3">
                    <div className="flex justify-between items-center"><label className="text-[10px] font-black text-cyan-500 uppercase tracking-[0.2em]">Master Background (Bối cảnh)</label><span className="text-[9px] text-gray-600 font-bold">KHÓA KHÔNG GIAN</span></div>
                    <textarea value={backgroundAnchor} onChange={e => setBackgroundAnchor(e.target.value)} placeholder="Kiến trúc, ánh sáng, không khí bối cảnh chủ đạo..." className="w-full bg-[#0b0f1a] border border-white/10 rounded-3xl p-6 h-32 text-xs outline-none focus:border-cyan-500/50" />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-6 pt-4 border-t border-white/5">
                  <select value={consistencyMode} onChange={e => setConsistencyMode(e.target.value)} className="bg-[#0b0f1a] p-4 rounded-2xl text-[11px] font-bold border border-white/5 uppercase tracking-widest text-indigo-400">
                    <option value="dynamic">🌊 Cốt truyện sinh động</option>
                    <option value="fixed">🔒 Super Freeze (Khóa cứng)</option>
                  </select>
                  <select value={promptOutputLang} onChange={e => setPromptOutputLang(e.target.value)} className="bg-[#0b0f1a] p-4 rounded-2xl text-[11px] font-bold border border-white/5 uppercase tracking-widest">
                    <option value="English">🇬🇧 English (Vẽ chuẩn nhất)</option>
                    <option value="Vietnamese">🇻🇳 Tiếng Việt</option>
                  </select>
                  <select value={voiceType} onChange={e => setVoiceType(e.target.value)} className="bg-[#0b0f1a] p-4 rounded-2xl text-[11px] font-bold border border-white/5 uppercase tracking-widest text-emerald-400">
                    <option value="off">🔇 Tắt thoại</option>
                    <option value="Female">👩 Giọng Nữ</option>
                    <option value="Male">👨 Giọng Nam</option>
                    <option value="Child">👶 Trẻ em</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">Cốt lõi nội dung (Core Idea)</label>
                  <textarea value={promptInput} onChange={e => setPromptInput(e.target.value)} placeholder="Mô tả hành trình hoặc ý tưởng của bạn tại đây..." className="w-full bg-[#0b0f1a] border border-white/10 rounded-[2.5rem] p-8 h-44 text-lg font-medium outline-none shadow-2xl" />
                </div>

                <button onClick={handleGenPrompt} disabled={isLoading} className="w-full bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-[length:200%_100%] animate-gradient p-8 rounded-[2.5rem] font-black uppercase text-sm tracking-[0.4em] shadow-[0_0_30px_rgba(79,70,229,0.3)] hover:scale-[1.01] active:scale-[0.99] transition-all duration-300">
                  ⚡ TẠO PROMPT 10 CỘT MASTER EDITION
                </button>
              </section>

              {promptOutput && (
                <div className="bg-[#161b2c] rounded-[3rem] border border-white/5 overflow-hidden shadow-2xl animate-in zoom-in-95 duration-500">
                  <div className="bg-white/5 p-6 flex justify-between items-center border-b border-white/5">
                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em]">OUTPUT ENGINE (PIPE FORMAT)</span>
                    <button onClick={() => copyToClipboard(promptOutput)} className="bg-indigo-600 px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-indigo-500 shadow-lg">COPY TO CLIPBOARD</button>
                  </div>
                  <pre className="p-12 text-[11px] code-font whitespace-pre-wrap text-gray-400 leading-[2.5] selection:bg-indigo-500/30">{promptOutput}</pre>
                </div>
              )}
            </div>
          )}

          {/* SCRIPTWRITER (TAB 2) */}
          {activeTab === Tab.SCRIPT && (
            <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in">
               <section className="bg-[#161b2c] p-10 rounded-[3rem] border border-white/5 space-y-8 shadow-2xl">
                 <textarea value={scriptTopic} onChange={e => setScriptTopic(e.target.value)} placeholder="Mô tả nội dung kịch bản chi tiết..." className="w-full bg-[#0b0f1a] border border-white/10 rounded-3xl p-8 h-56 outline-none text-lg leading-relaxed" />
                 <div className="grid grid-cols-3 gap-8">
                    <select value={scriptTone} onChange={e => setScriptTone(e.target.value)} className="bg-[#0b0f1a] p-5 rounded-2xl border border-white/10 font-bold uppercase text-[10px] tracking-widest text-indigo-400">
                        <option value="Logical">🧠 Siêu Logic & Kỹ thuật</option>
                        <option value="Emotional">❤️ Sâu sắc & Cảm xúc</option>
                        <option value="Action">🔥 Kịch tính & Tốc độ</option>
                    </select>
                    <select value={scriptLang} onChange={e => setScriptLang(e.target.value)} className="bg-[#0b0f1a] p-5 rounded-2xl border border-white/10 font-bold uppercase text-[10px] tracking-widest">
                        <option value="Vietnamese">🇻🇳 Tiếng Việt</option>
                        <option value="English">🇬🇧 English</option>
                    </select>
                    <button onClick={handleGenScript} className="bg-emerald-600 hover:bg-emerald-500 rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-xl shadow-emerald-600/20 transition-all">📜 VIẾT KỊCH BẢN</button>
                 </div>
               </section>
               {scriptData && (
                 <div className="space-y-10 animate-in slide-in-from-bottom-10">
                    <div className="grid grid-cols-2 gap-10">
                        <div className="bg-[#161b2c] p-8 rounded-[2rem] border border-white/5"><h4 className="text-[10px] font-black text-pink-500 uppercase mb-4 tracking-widest">Visual Anchor</h4><p className="text-xs italic text-gray-400 leading-loose">{scriptData.character}</p></div>
                        <div className="bg-[#161b2c] p-8 rounded-[2rem] border border-white/5"><h4 className="text-[10px] font-black text-cyan-500 uppercase mb-4 tracking-widest">Master Background</h4><p className="text-xs italic text-gray-400 leading-loose">{scriptData.background}</p></div>
                    </div>
                    <div className="bg-[#161b2c] p-12 rounded-[3rem] border border-white/5 relative overflow-hidden">
                       <div className="absolute top-0 right-0 p-4"><button onClick={() => copyToClipboard(scriptData.script)} className="text-[10px] bg-white/5 px-4 py-2 rounded-lg font-black uppercase hover:bg-white/10">Copy Script</button></div>
                       <pre className="text-sm text-gray-300 leading-[2] whitespace-pre-wrap code-font">{scriptData.script}</pre>
                    </div>
                    <button onClick={() => { setVisualAnchor(scriptData.character); setBackgroundAnchor(scriptData.background); setPromptInput(`Video based on: ${scriptTopic}`); setActiveTab(Tab.HOME); showToastMsg("🚀 Đã đồng bộ dữ liệu sang Visual Engine!"); }} className="w-full bg-indigo-600/10 border border-indigo-600/50 py-6 rounded-3xl text-xs font-black uppercase tracking-[0.3em] text-indigo-400 hover:bg-indigo-600/20 shadow-2xl">🔥 CHUYỂN DỮ LIỆU SANG VISUAL PROMPT ENGINE</button>
                 </div>
               )}
            </div>
          )}

          {/* VIDEO SEO (TAB 3) */}
          {activeTab === Tab.VIDEO && (
            <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in">
              <section className="bg-[#161b2c] p-10 rounded-[3rem] border border-white/5 space-y-8 shadow-2xl">
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Tên Kênh YouTube</label>
                    <input value={channelName} onChange={e => setChannelName(e.target.value)} placeholder="Kênh của bạn..." className="w-full bg-[#0b0f1a] border border-white/10 rounded-2xl p-5 text-sm font-bold outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Chiến thuật Video</label>
                    <select value={videoTone} onChange={e => setVideoTone(e.target.value)} className="w-full bg-[#0b0f1a] border border-white/10 rounded-2xl p-5 text-sm font-bold outline-none">
                      <option value="seo">🔍 Tối ưu Keyword (Search)</option>
                      <option value="clickbait">😱 Gây tò mò (Shock/High CTR)</option>
                      <option value="storytelling">📖 Dẫn dắt tâm lý (Story)</option>
                    </select>
                  </div>
                </div>
                <textarea value={videoTopic} onChange={e => setVideoTopic(e.target.value)} placeholder="Chủ đề video..." className="w-full bg-[#0b0f1a] border border-white/10 rounded-[2.5rem] p-8 h-32 text-lg outline-none" />
                <button onClick={handleGenSEO} className="w-full bg-indigo-600 hover:bg-indigo-500 py-6 rounded-3xl font-black uppercase text-xs tracking-[0.3em] transition-all">🚀 TẠO BỘ SEO METADATA TOÀN DIỆN</button>
              </section>
              {seoData && (
                <div className="bg-[#161b2c] p-12 rounded-[3rem] border border-white/5 space-y-10 shadow-2xl animate-in zoom-in-95">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center"><span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Tiêu đề Viral (Clickbait)</span><button onClick={() => copyToClipboard(seoData.title)} className="text-[9px] bg-indigo-600 px-3 py-1 rounded-lg">Copy</button></div>
                    <div className="bg-black/20 p-6 rounded-2xl border border-white/5 font-black text-xl text-white">{seoData.title}</div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center"><span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Mô tả tối ưu SEO</span><button onClick={() => copyToClipboard(seoData.description)} className="text-[9px] bg-indigo-600 px-3 py-1 rounded-lg">Copy</button></div>
                    <div className="bg-black/20 p-8 rounded-2xl border border-white/5 text-sm text-gray-400 leading-relaxed italic">{seoData.description}</div>
                  </div>
                  <div className="space-y-4">
                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Keywords / Hashtags (#)</span>
                    <div className="bg-black/20 p-6 rounded-2xl border border-white/5 text-xs text-indigo-300 font-black tracking-widest">{seoData.hashtags}</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* THUMBNAIL PRO (TAB 4) */}
          {activeTab === Tab.THUMBNAIL && (
            <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in">
              <section className="bg-[#161b2c] p-10 rounded-[3rem] border border-white/5 space-y-8 shadow-2xl">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-orange-500 uppercase tracking-widest">Visual Style cho Thumbnail</label>
                  <select value={thumbStyle} onChange={e => setThumbStyle(e.target.value)} className="w-full bg-[#0b0f1a] border-2 border-orange-500/30 rounded-2xl p-5 text-sm font-black outline-none">
                    <option value="Hyper-realistic">📸 Real Photo / 8K Cinematic</option>
                    <option value="3D Pixar">🎨 3D Animation (Pixar Look)</option>
                    <option value="Anime">🌸 Anime Aesthetic</option>
                    <option value="Cyberpunk">🌌 Cyberpunk Neon</option>
                  </select>
                </div>
                <textarea value={thumbContext} onChange={e => setThumbContext(e.target.value)} placeholder="Mô tả bối cảnh hoặc hành động đặc biệt muốn có trong Thumbnail..." className="w-full bg-[#0b0f1a] border border-white/10 rounded-3xl p-8 h-44 text-lg outline-none shadow-inner" />
                <button onClick={handleGenThumb} className="w-full bg-orange-600 hover:bg-orange-500 py-6 rounded-3xl font-black uppercase text-xs tracking-[0.3em] shadow-xl shadow-orange-600/20 transition-all">🎨 TẠO PROMPT THUMBNAIL (HIGH CTR)</button>
              </section>
              {thumbOutput && (
                <div className="bg-[#161b2c] p-12 rounded-[3rem] border border-white/5 shadow-2xl animate-in zoom-in-95 relative overflow-hidden">
                  <span className="text-[10px] font-black text-orange-400 uppercase tracking-widest block mb-6">Thumbnail Generation Prompt:</span>
                  <pre className="text-sm text-gray-400 italic leading-loose whitespace-pre-wrap selection:bg-orange-500/20">"{thumbOutput}"</pre>
                  <button onClick={() => copyToClipboard(thumbOutput)} className="mt-8 w-full bg-white/5 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-white/10 hover:bg-white/10">Copy Prompt</button>
                </div>
              )}
            </div>
          )}

          {/* TIMELAPSE AI (TAB 5) */}
          {activeTab === Tab.TIMELAPSE && (
            <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in">
               <section className="bg-[#161b2c] p-10 rounded-[3rem] border border-white/5 space-y-8 shadow-2xl">
                  <div className="grid grid-cols-2 gap-10">
                    <div className="space-y-3">
                        <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Chế độ Timelapse</label>
                        <select value={timelapseMode} onChange={e => setTimelapseMode(e.target.value)} className="w-full bg-[#0b0f1a] p-5 rounded-2xl border-2 border-indigo-600/30 text-sm font-black text-indigo-400 outline-none">
                            <option value="manual">🛠️ Thủ công (A ➔ B)</option>
                            <option value="vision">📸 Vision AI (Upload frames)</option>
                        </select>
                    </div>
                    <div className="space-y-3">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Đối tượng tiến hóa</label>
                        <textarea value={timeChar} onChange={e => setTimeChar(e.target.value)} placeholder="Nhân vật, hạt mầm, thành phố..." className="w-full bg-[#0b0f1a] border border-white/10 rounded-2xl p-4 h-24 outline-none text-xs" />
                    </div>
                  </div>

                  {timelapseMode === 'manual' && (
                    <div className="grid grid-cols-2 gap-8 p-8 bg-black/20 rounded-3xl animate-in slide-in-from-top-4">
                        <textarea value={timeStateA} onChange={e => setTimeStateA(e.target.value)} placeholder="0% (Bắt đầu)..." className="bg-[#0b0f1a] p-5 rounded-2xl h-32 text-xs outline-none shadow-inner" />
                        <textarea value={timeStateB} onChange={e => setTimeStateB(e.target.value)} placeholder="100% (Hoàn thiện)..." className="bg-[#0b0f1a] p-5 rounded-2xl h-32 text-xs outline-none shadow-inner" />
                        <input value={timeAction} onChange={e => setTimeAction(e.target.value)} placeholder="Hành động tiến hóa chính..." className="col-span-2 bg-[#0b0f1a] p-5 rounded-2xl text-xs outline-none" />
                    </div>
                  )}

                  {timelapseMode === 'vision' && (
                    <div className="grid grid-cols-5 gap-4 p-6 bg-black/20 rounded-3xl">
                        {['img0', 'img30', 'img50', 'img70', 'img100'].map(s => (
                            <label key={s} className="w-full aspect-square bg-[#0b0f1a] border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center cursor-pointer overflow-hidden hover:border-indigo-500 transition-all">
                                {batchImages[s] ? <img src={URL.createObjectURL(batchImages[s]!)} className="w-full h-full object-cover" /> : <div className="text-[8px] font-black uppercase text-gray-600 text-center">{s.replace('img','')}%<br/>Upload</div>}
                                <input type="file" className="hidden" onChange={e => setBatchImages({...batchImages, [s]: e.target.files?.[0] || null})} />
                            </label>
                        ))}
                    </div>
                  )}
                  <button onClick={handleGenTimelapse} className="w-full bg-indigo-600 py-6 rounded-3xl font-black uppercase text-xs tracking-[0.3em] shadow-xl shadow-indigo-600/20">⏳ TẠO QUY TRÌNH TIẾN HÓA (TIMELAPSE)</button>
               </section>
               {timeOutput && (
                 <div className="bg-[#161b2c] p-12 rounded-[3rem] border border-white/5 animate-in zoom-in-95 shadow-2xl">
                    <pre className="text-xs text-gray-400 italic leading-[2] whitespace-pre-wrap selection:bg-indigo-500/30">{timeOutput}</pre>
                    <button onClick={() => copyToClipboard(timeOutput)} className="mt-8 w-full bg-white/5 py-4 rounded-2xl text-[10px] font-black uppercase border border-white/5">Copy Sequence</button>
                 </div>
               )}
            </div>
          )}

          {/* SPY COMPETITOR (TAB 6) */}
          {activeTab === Tab.SPY && (
            <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in">
               <section className="bg-[#161b2c] p-10 rounded-[3rem] border border-white/5 space-y-8 shadow-2xl">
                  <div className="flex justify-between items-center px-2">
                    <label className="text-[10px] font-black text-rose-500 uppercase tracking-widest">Dữ liệu bóc tách đối thủ</label>
                    <span className="text-[9px] text-gray-600 font-bold uppercase italic italic">AI sẽ giải mã chiến thuật Viral</span>
                  </div>
                  <textarea value={spyInput} onChange={e => setSpyInput(e.target.value)} placeholder="Dán Transcript, Title, hoặc nội dung video đối thủ tại đây..." className="w-full bg-[#0b0f1a] border border-white/10 rounded-[2.5rem] p-10 h-64 outline-none text-sm leading-relaxed shadow-inner" />
                  <button onClick={handleGenSpy} className="w-full bg-rose-600 hover:bg-rose-500 py-6 rounded-3xl font-black uppercase text-sm tracking-[0.2em] shadow-xl shadow-rose-600/20 transition-all">🕵️ REVERSE ENGINEERING VIDEO</button>
               </section>
               {spyData && (
                 <div className="space-y-10 animate-in slide-in-from-bottom-10">
                    <div className="grid grid-cols-2 gap-8">
                        <div className="bg-[#161b2c] p-8 rounded-[2rem] border border-white/5"><h4 className="text-[10px] font-black text-rose-500 uppercase mb-4 tracking-widest">Viral Strategy</h4><p className="text-xs text-gray-400 italic leading-loose">{spyData.strategy}</p></div>
                        <div className="bg-[#161b2c] p-8 rounded-[2rem] border border-white/5"><h4 className="text-[10px] font-black text-rose-500 uppercase mb-4 tracking-widest">Original Title</h4><p className="text-lg font-black text-white">{spyData.title}</p></div>
                    </div>
                    <div className="bg-[#161b2c] p-10 rounded-[3rem] border border-white/5"><h4 className="text-[10px] font-black text-rose-500 uppercase mb-6 tracking-widest">AI Prompts (Reconstructed)</h4><pre className="text-xs text-gray-500 italic whitespace-pre-wrap leading-relaxed selection:bg-rose-500/20">"{spyData.prompts}"</pre></div>
                    <div className="bg-[#161b2c] p-10 rounded-[3rem] border border-white/5"><h4 className="text-[10px] font-black text-rose-500 uppercase mb-6 tracking-widest">Bóc tách kịch bản gốc</h4><pre className="text-xs text-gray-400 italic leading-loose whitespace-pre-wrap">{spyData.script}</pre></div>
                 </div>
               )}
            </div>
          )}

          {/* GUIDE (TAB 7) */}
          {activeTab === Tab.GUIDE && (
            <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in">
                <section className="bg-[#161b2c] p-12 rounded-[3.5rem] border border-white/5 space-y-12 shadow-2xl">
                    <div className="space-y-6">
                        <h3 className="text-2xl font-black text-indigo-400 uppercase tracking-widest">🎯 HƯỚNG DẪN PROMPT 10 CỘT</h3>
                        <p className="text-sm text-gray-400 leading-relaxed font-medium">Cấu hình chuẩn cho Video Cinematic: <br/><br/>
                        1. **Visual Engine**: Chọn Output <span className="text-white">English</span> để AI vẽ chuẩn khối và bối cảnh nhất. <br/>
                        2. **Visual Anchor**: Khóa gương mặt, trang phục (VD: "Vietnamese scholar in 18th century green robes, sharp observant eyes"). <br/>
                        3. **Master Background**: Khóa không gian (VD: "Ancient Vietnamese village Dong Xuyen, bamboo groves, misty morning"). <br/>
                        4. **Dialog**: Chọn <span className="text-white">Tiếng Việt</span> nếu muốn có thuyết minh, tool sẽ tự trộn English (Visual) và Tiếng Việt (Thoại) vào Pipe format.</p>
                    </div>
                    <div className="p-10 bg-indigo-600/10 border border-indigo-600/30 rounded-[2.5rem] space-y-6 shadow-inner">
                        <h4 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-300">💡 CHIẾN THUẬT ĐỒNG NHẤT (CONSISTENCY)</h4>
                        <ul className="text-xs text-gray-400 space-y-5 list-disc ml-6">
                            <li><strong>Bí quyết:</strong> AI vẽ hình ảnh dựa trên 50-100 từ đầu tiên. Visual Anchor của tool này sẽ tự động ép mô tả nhân vật vào đầu mỗi Scene, giúp nhân vật không bị biến đổi qua các cảnh.</li>
                            <li><strong>Establishing Shot:</strong> Cảnh 1 luôn là cảnh toàn để AI "nhớ" bối cảnh của toàn bộ Video.</li>
                        </ul>
                    </div>
                </section>
            </div>
          )}

          {/* HISTORY (TAB 8) */}
          {activeTab === Tab.HISTORY && (
            <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in">
               <div className="bg-[#161b2c] p-10 rounded-[3rem] border border-white/5 shadow-2xl">
                  <div className="flex justify-between items-center mb-10">
                    <h3 className="text-lg font-black uppercase tracking-widest text-indigo-400">Lịch sử Gần nhất</h3>
                    <button onClick={() => { localStorage.removeItem('pro_prompt_history_v11'); setHistory([]); }} className="text-[10px] text-rose-500 font-black uppercase underline tracking-widest">Xóa sạch Lịch sử</button>
                  </div>
                  <div className="space-y-6">
                    {history.length === 0 ? (
                      <div className="text-center py-24 text-gray-700 font-black uppercase tracking-widest italic">Chưa có bản ghi nào được lưu trữ.</div>
                    ) : (
                      history.map(item => (
                        <div key={item.id} className="bg-black/20 p-8 rounded-3xl border border-white/5 group hover:border-indigo-500/30 transition-all duration-300">
                           <div className="flex justify-between text-[9px] font-black uppercase tracking-[0.2em] mb-3">
                              <span className="text-indigo-500">{item.type}</span>
                              <span className="text-gray-700">{item.time}</span>
                           </div>
                           <p className="text-xs text-gray-400 line-clamp-2 italic leading-relaxed">"{item.text}..."</p>
                           <div className="mt-4 opacity-0 group-hover:opacity-100 transition-opacity"><button onClick={() => copyToClipboard(item.text)} className="text-[9px] text-indigo-400 font-bold uppercase underline">Copy lại dữ liệu</button></div>
                        </div>
                      ))
                    )}
                  </div>
               </div>
            </div>
          )}

          {/* SETTINGS (TAB 9) */}
          {activeTab === Tab.SETTINGS && (
            <div className="max-w-xl mx-auto py-12 animate-in zoom-in-95 duration-500">
               <div className="bg-[#161b2c] p-14 rounded-[3.5rem] border border-white/5 shadow-2xl space-y-12">
                  <div className="text-center space-y-6">
                    <div className="w-24 h-24 bg-indigo-600/10 rounded-full flex items-center justify-center mx-auto border border-indigo-600/20 shadow-[0_0_40px_rgba(79,70,229,0.15)]"><span className="text-5xl">🔑</span></div>
                    <h3 className="text-2xl font-black uppercase tracking-[0.2em] text-white">Cấu hình Hệ Thống</h3>
                  </div>

                  <div className="space-y-10">
                    <div className="space-y-5">
                      <div className="flex justify-between items-center px-1">
                        <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Google Gemini API Key</label>
                        <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-[9px] text-gray-600 font-bold uppercase underline hover:text-indigo-400">Lấy key tại AI Studio</a>
                      </div>
                      <input 
                        type="password" 
                        value={manualApiKey} 
                        onChange={e => setManualApiKey(e.target.value)} 
                        placeholder="Dán API Key (AIza...) để chạy công khai" 
                        className="w-full bg-[#0b0f1a] border border-white/10 rounded-2xl p-6 text-sm font-mono outline-none text-indigo-400 focus:border-indigo-500 shadow-inner"
                      />
                      <button 
                        onClick={() => {
                          localStorage.setItem('pro_prompt_manual_api_key', manualApiKey);
                          setIsKeyValid(true);
                          showToastMsg("✅ Đã lưu API Key thủ công!");
                        }}
                        className="w-full bg-indigo-600/10 border border-indigo-600/30 py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-indigo-400 hover:bg-indigo-600/20 shadow-lg"
                      >
                        LƯU KEY THỦ CÔNG
                      </button>
                    </div>

                    <div className="relative"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div><div className="relative flex justify-center text-[10px] uppercase font-black text-gray-800 bg-[#161b2c] px-4">HOẶC DÙNG KEY PRIVATE</div></div>

                    <div className="space-y-5">
                      <p className="text-[10px] text-gray-500 text-center leading-relaxed font-bold uppercase tracking-widest">Sử dụng trình chọn Key của AI Studio</p>
                      <button 
                        onClick={() => {
                          // @ts-ignore
                          if (window.aistudio) window.aistudio.openSelectKey();
                          showToastMsg("Trình chọn Key đang mở...");
                        }} 
                        className="w-full bg-indigo-600 hover:bg-indigo-500 py-6 rounded-3xl font-black uppercase text-xs tracking-[0.3em] shadow-2xl shadow-indigo-600/30 transition-all"
                      >
                        🔌 CHỌN API KEY TỪ AI STUDIO
                      </button>
                    </div>

                    <div className="pt-10 border-t border-white/5 text-center">
                        <p className="text-[10px] text-gray-700 font-black uppercase tracking-[0.2em]">"Sức mạnh của trí tuệ, trong tầm tay của bạn"</p>
                        <span className="text-[9px] text-gray-800 font-bold uppercase tracking-widest italic mt-2 block">Powered by HaVu Pro93</span>
                    </div>
                  </div>
               </div>
            </div>
          )}
        </div>

        {/* BOTTOM GLOBAL PROGRESS DOCK */}
        <div className={`fixed bottom-0 left-72 right-0 bg-[#0b0f1a]/95 backdrop-blur-3xl border-t border-white/5 p-6 z-50 transition-all duration-700 ease-in-out shadow-[0_-20px_50px_rgba(0,0,0,0.5)] ${isLoading ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'}`}>
          <div className="max-w-5xl mx-auto space-y-5">
             <div className="flex justify-between items-center px-4">
                <div className="flex items-center gap-4">
                    <div className="w-3 h-3 rounded-full bg-indigo-500 animate-ping shadow-[0_0_15px_#4f46e5]"></div>
                    <span className="text-[11px] font-black uppercase tracking-[0.3em] text-indigo-400">{loadingStatus}</span>
                </div>
                <span className="text-[10px] font-black text-white bg-indigo-600 px-4 py-1.5 rounded-full shadow-lg shadow-indigo-600/30">{progress}%</span>
             </div>
             <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden p-[1.5px] border border-white/5">
                <div className="h-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 transition-all duration-300 ease-out rounded-full shadow-[0_0_20px_#4f46e5]" style={{ width: `${progress}%` }}></div>
             </div>
          </div>
        </div>
      </main>

      {/* GLOBAL TOAST */}
      {toast && (
        <div className="fixed bottom-12 right-12 bg-indigo-600 text-white px-12 py-6 rounded-3xl shadow-[0_20px_60px_rgba(79,70,229,0.4)] z-[999] animate-in slide-in-from-right-20 duration-500 border border-white/10 font-black text-xs uppercase tracking-[0.2em]">
           {toast}
        </div>
      )}
    </div>
  );
};

export default App;
