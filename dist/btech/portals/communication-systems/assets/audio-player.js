/**
 * Unified Portal Audio Player Companion
 * Native HTML5 Audio playback, interactive scrubbing, and lyrics-style highlighting.
 */
class PortalAudioPlayer {
    constructor() {
        this.audio = null;
        this.isPlaying = false;
        this.mp3Url = '';
        this.name = '';
        this.isExam = false;
        this.syncMap = window.portalAudioSyncMap || [];
        
        // UI elements
        this.btnTrigger = null;
        this.panel = null;
        this.btnPlayPause = null;
        this.sliderProgress = null;
        this.lblTime = null;
        this.lblTimeTotal = null;
        
        // State tracking
        this.lastActiveId = null;
        
        this.init();
    }
    
    init() {
        const path = window.location.pathname;
        const filename = path.split(/[\/]/).pop() || 'index.html';
        
        const m = filename.match(/^((?:ds_|mp_)?unit\d)(viva|exam)\.html$/);
        if (!m) return;
        
        const unitPart = m[1];
        const typePart = m[2];
        this.isExam = (typePart === 'exam');
        
        if (unitPart.startsWith('mp_')) {
            const unitNum = unitPart.replace('mp_unit', '');
            this.name = `mp_${typePart}_unit${unitNum}`;
        } else if (unitPart.startsWith('ds_')) {
            const unitNum = unitPart.replace('ds_unit', '');
            this.name = `ds_${typePart}_unit${unitNum}`;
        } else {
            const unitNum = unitPart.replace('unit', '');
            this.name = `${typePart}_unit${unitNum}`;
        }
        
        this.mp3Url = `assets/audio/${this.name}.mp3`;
        
        this.injectStyles();
        this.injectTriggerButton();
        this.injectControlPanel();
        
        // Wait for DOM to be fully ready before parsing QA elements
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.prepareSelectableElements());
        } else {
            this.prepareSelectableElements();
        }
    }
    
    injectStyles() {
        const styleId = "portal-audio-player-styles";
        if (document.getElementById(styleId)) return;
        
        const style = document.createElement('style');
        style.id = styleId;
        style.innerHTML = `
            .audio-control-panel {
                position: fixed;
                bottom: 24px;
                left: 50%;
                transform: translateX(-50%) translateY(120%);
                width: 90%;
                max-width: 680px;
                background: rgba(15, 23, 42, 0.85);
                backdrop-filter: blur(20px);
                border: 1px solid rgba(51, 65, 85, 0.4);
                border-radius: 16px;
                padding: 16px 20px;
                z-index: 9999;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6), 0 0 30px rgba(6, 182, 212, 0.1);
                transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
                opacity: 0;
                pointer-events: none;
            }
            .audio-control-panel.active {
                transform: translateX(-50%) translateY(0);
                opacity: 1;
                pointer-events: auto;
            }
            .audio-glow-viva:hover {
                box-shadow: 0 0 15px rgba(16, 185, 129, 0.3);
            }
            .audio-glow-exam:hover {
                box-shadow: 0 0 15px rgba(245, 158, 11, 0.3);
            }
            .custom-slider {
                appearance: none;
                width: 100%;
                height: 5px;
                border-radius: 5px;
                background: #1e293b;
                outline: none;
                cursor: pointer;
            }
            .custom-slider::-webkit-slider-thumb {
                appearance: none;
                width: 12px;
                height: 12px;
                border-radius: 50%;
                background: #06b6d4;
                box-shadow: 0 0 8px #06b6d4;
                cursor: pointer;
                transition: transform 0.1s;
            }
            .custom-slider::-webkit-slider-thumb:hover {
                transform: scale(1.3);
            }
            
            /* Highlighting & selectability classes */
            .audio-selectable {
                transition: all 0.3s ease;
                border-left: 3px solid transparent;
            }
            .audio-selectable:hover {
                background: rgba(6, 182, 212, 0.04);
                box-shadow: inset 2px 0 0 rgba(6, 182, 212, 0.2);
            }
            .audio-active-q {
                color: #06b6d4 !important; /* cyan-400 */
                text-shadow: 0 0 8px rgba(6, 182, 212, 0.3);
                background: rgba(6, 182, 212, 0.08) !important;
                border-left: 3px solid #06b6d4 !important;
                padding-left: 12px !important;
                border-radius: 0 8px 8px 0;
            }
            .audio-active-a-viva {
                background: rgba(16, 185, 129, 0.08) !important; /* emerald-400 */
                border-left: 3px solid #10b981 !important;
                padding-left: 12px !important;
                border-radius: 0 12px 12px 0;
            }
            .audio-active-a-exam {
                background: rgba(245, 158, 11, 0.08) !important; /* amber-400 */
                border-left: 3px solid #f59e0b !important;
                padding-left: 12px !important;
                border-radius: 0 12px 12px 0;
            }
        `;
        document.head.appendChild(style);
    }
    
    injectTriggerButton() {
        const h1 = document.querySelector('h1');
        if (!h1) return;
        
        let container = h1.parentElement;
        if (container.tagName !== 'DIV' || !container.classList.contains('flex')) {
            const wrapper = document.createElement('div');
            wrapper.className = "flex flex-col md:flex-row md:items-center gap-4 mb-2";
            h1.parentNode.insertBefore(wrapper, h1);
            wrapper.appendChild(h1);
            container = wrapper;
        }
        
        const btn = document.createElement('button');
        btn.id = "audio-trigger-btn";
        
        const themeClass = this.isExam ? "border-amber-800 bg-amber-950/40 text-amber-400 audio-glow-exam" : "border-emerald-800 bg-emerald-950/40 text-emerald-400 audio-glow-viva";
        btn.className = `inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold font-mono-tech transition-all border ${themeClass} cursor-pointer hover:scale-[1.03] active:scale-[0.98] duration-200`;
        btn.innerHTML = `
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.536 8.464a5 5 0 010 7.072M18.364 5.636a9 9 0 010 12.728M12 18.75V5.25L7.75 9.5H4.5v5h3.25L12 18.75z"></path>
            </svg>
            <span>AUDIO COMPANION</span>
        `;
        
        btn.onclick = () => this.activatePlayer();
        container.appendChild(btn);
    }
    
    injectControlPanel() {
        const panel = document.createElement('div');
        panel.id = "audio-player-panel";
        panel.className = "audio-control-panel";
        
        const titleText = document.title.replace(' - Oral Q&A Console', '').replace(' - Revision Console', '');
        
        panel.innerHTML = `
            <div class="flex flex-col gap-3">
                <div class="flex justify-between items-center">
                    <div>
                        <span class="text-[9px] font-mono-tech font-bold uppercase tracking-wider text-slate-500 block">Active Lesson Audio</span>
                        <h4 class="text-xs font-bold text-white font-mono-tech mt-0.5" id="audio-panel-title">${titleText}</h4>
                    </div>
                    <button id="audio-close-btn" class="p-1 text-slate-500 hover:text-slate-200 cursor-pointer transition-colors" title="Close and Reset Audio">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>
                
                <div class="flex items-center gap-4 mt-1">
                    <button id="audio-play-pause-btn" class="p-3.5 rounded-full bg-cyan-500 hover:bg-cyan-400 text-black font-bold shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer">
                        <svg id="play-pause-svg" class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z"></path>
                        </svg>
                    </button>
                    
                    <button id="audio-skip-back" class="p-1 text-slate-400 hover:text-white cursor-pointer transition-colors" title="Rewind 10s">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0019 16V8a1 1 0 00-1.6-.8l-5.334 4zM4.066 11.2a1 1 0 000 1.6l5.334 4A1 1 0 0011 16V8a1 1 0 00-1.6-.8l-5.334 4z"></path>
                        </svg>
                    </button>
                    
                    <div class="flex-grow flex items-center gap-3">
                        <span id="audio-time-current" class="text-[10px] font-mono-tech text-slate-400 w-10 text-right">00:00</span>
                        <input id="audio-progress-slider" type="range" min="0" max="100" value="0" class="custom-slider flex-grow">
                        <span id="audio-time-total" class="text-[10px] font-mono-tech text-slate-400 w-10">00:00</span>
                    </div>
                    
                    <button id="audio-skip-forward" class="p-1 text-slate-400 hover:text-white cursor-pointer transition-colors" title="Fast Forward 10s">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.934 12.8a1 1 0 000-1.6L6.6 7.2A1 1 0 005 8v8a1 1 0 001.6.8l5.334-4zM19.934 12.8a1 1 0 000-1.6l-5.334-4A1 1 0 0013 8v8a1 1 0 001.6.8l5.334-4z"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(panel);
        
        this.panel = panel;
        this.btnPlayPause = panel.querySelector('#audio-play-pause-btn');
        this.sliderProgress = panel.querySelector('#audio-progress-slider');
        this.lblTime = panel.querySelector('#audio-time-current');
        this.lblTimeTotal = panel.querySelector('#audio-time-total');
        
        this.btnPlayPause.onclick = () => this.togglePlayPause();
        panel.querySelector('#audio-close-btn').onclick = () => this.deactivatePlayer();
        panel.querySelector('#audio-skip-back').onclick = () => this.skip(-10);
        panel.querySelector('#audio-skip-forward').onclick = () => this.skip(10);
        
        this.sliderProgress.oninput = (e) => this.seekTo(e.target.value);
    }
    
    prepareSelectableElements() {
        const isExam = this.isExam;
        
        if (!isExam) {
            // 1. Viva pages (using classes viva-card, ids ans-X)
            const cards = document.querySelectorAll('.viva-card');
            cards.forEach((card, idx) => {
                const id = idx + 1;
                
                // Question selection
                const qEl = card.querySelector('h4');
                if (qEl) {
                    qEl.setAttribute('data-audio-id', `q${id}`);
                    qEl.classList.add('audio-selectable');
                    qEl.style.cursor = 'pointer';
                    
                    qEl.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.jumpTo(`q${id}`);
                    });
                }
                
                // Answer selection
                const aEl = card.querySelector(`#ans-${id}`);
                if (aEl) {
                    aEl.setAttribute('data-audio-id', `a${id}`);
                    aEl.classList.add('audio-selectable');
                    aEl.style.cursor = 'pointer';
                    
                    aEl.addEventListener('click', (e) => {
                        if (window.getSelection().toString()) return; // Skip if text is being highlighted
                        
                        // Prevent conflict with checklist clicks
                        if (e.target.tagName === 'INPUT' || e.target.type === 'checkbox' || e.target.closest('label')) {
                            return;
                        }
                        this.jumpTo(`a${id}`);
                    });
                }
            });
        } else {
            // 2. Exam pages (using tags article, h2, classes p-6)
            const articles = document.querySelectorAll('article');
            articles.forEach((article, idx) => {
                const id = idx + 1;
                
                // Question selection
                const qEl = article.querySelector('h2');
                if (qEl) {
                    qEl.setAttribute('data-audio-id', `q${id}`);
                    qEl.classList.add('audio-selectable');
                    qEl.style.cursor = 'pointer';
                    
                    qEl.addEventListener('click', (e) => {
                        this.jumpTo(`q${id}`);
                    });
                }
                
                // Answer selection
                const aEl = article.querySelector('.p-6');
                if (aEl) {
                    aEl.setAttribute('data-audio-id', `a${id}`);
                    aEl.classList.add('audio-selectable');
                    aEl.style.cursor = 'pointer';
                    
                    aEl.addEventListener('click', (e) => {
                        if (window.getSelection().toString()) return;
                        if (e.target.tagName === 'BUTTON' || e.target.textContent.includes('REVISED')) {
                            return;
                        }
                        this.jumpTo(`a${id}`);
                    });
                }
            });
        }
    }
    
    activatePlayer() {
        if (!this.audio) {
            this.audio = new Audio(this.mp3Url);
            this.audio.ontimeupdate = () => this.onTimeUpdate();
            this.audio.ondurationchange = () => this.onDurationChange();
            this.audio.onended = () => this.onEnded();
        }
        
        this.panel.classList.add('active');
        
        if (!this.isPlaying) {
            this.play();
        }
    }
    
    deactivatePlayer() {
        this.pause();
        this.reset();
        this.highlightActiveElement(null);
        this.panel.classList.remove('active');
    }
    
    play() {
        if (!this.audio) return;
        this.audio.play()
            .then(() => {
                this.isPlaying = true;
                this.updatePlayPauseUI();
            })
            .catch(err => {
                console.error("Playback failed: ", err);
            });
    }
    
    pause() {
        if (!this.audio) return;
        this.audio.pause();
        this.isPlaying = false;
        this.updatePlayPauseUI();
    }
    
    reset() {
        if (!this.audio) return;
        this.audio.currentTime = 0;
        this.sliderProgress.value = 0;
        this.lblTime.textContent = "00:00";
    }
    
    togglePlayPause() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }
    
    skip(seconds) {
        if (!this.audio) return;
        let targetTime = this.audio.currentTime + seconds;
        if (targetTime < 0) targetTime = 0;
        if (targetTime > this.audio.duration) targetTime = this.audio.duration;
        this.audio.currentTime = targetTime;
    }
    
    seekTo(percent) {
        if (!this.audio || !this.audio.duration) return;
        const targetTime = (percent / 100) * this.audio.duration;
        this.audio.currentTime = targetTime;
    }
    
    jumpTo(audioId) {
        const item = this.syncMap.find(x => x.element_id === audioId);
        if (!item) return;
        
        if (!this.audio) {
            this.activatePlayer();
        } else {
            this.panel.classList.add('active');
        }
        
        this.audio.currentTime = item.start_ms / 1000;
        if (!this.isPlaying) {
            this.play();
        }
        
        this.highlightActiveElement(audioId);
    }
    
    highlightActiveElement(audioId) {
        if (this.lastActiveId === audioId) return;
        
        // Remove active CSS classes from all selectable items
        document.querySelectorAll('.audio-selectable').forEach(el => {
            el.classList.remove('audio-active-q', 'audio-active-a-viva', 'audio-active-a-exam');
        });
        
        this.lastActiveId = audioId;
        if (!audioId) return;
        
        const el = document.querySelector(`[data-audio-id="${audioId}"]`);
        if (el) {
            const isQ = audioId.startsWith('q');
            if (isQ) {
                el.classList.add('audio-active-q');
            } else {
                const highlightClass = this.isExam ? 'audio-active-a-exam' : 'audio-active-a-viva';
                el.classList.add(highlightClass);
                
                // If it is a viva answer panel, auto-expand it dynamically!
                if (!this.isExam) {
                    const idNum = audioId.replace('a', '');
                    const ansEl = document.getElementById(`ans-${idNum}`);
                    if (ansEl && ansEl.classList.contains('hidden')) {
                        if (typeof window.toggleAnswer === 'function') {
                            window.toggleAnswer(idNum);
                        } else {
                            ansEl.classList.remove('hidden');
                            const arrowEl = document.getElementById(`arrow-${idNum}`);
                            if (arrowEl) {
                                arrowEl.style.transform = 'rotate(180deg)';
                                arrowEl.style.color = '#10b981';
                            }
                        }
                    }
                }
            }
            
            // Smoothly scroll the line container into view
            el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }
    
    formatTime(sec) {
        if (isNaN(sec) || sec === Infinity) return "00:00";
        const m = Math.floor(sec / 60).toString().padStart(2, '0');
        const s = Math.floor(sec % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    }
    
    onTimeUpdate() {
        if (!this.audio || !this.audio.duration) return;
        const current = this.audio.currentTime;
        const duration = this.audio.duration;
        
        this.sliderProgress.value = (current / duration) * 100;
        this.lblTime.textContent = this.formatTime(current);
        
        // Find matching item in sync map based on current time in ms
        const timeMs = current * 1000;
        let activeId = null;
        for (const item of this.syncMap) {
            if (timeMs >= item.start_ms && timeMs < item.end_ms) {
                activeId = item.element_id;
                break;
            }
        }
        
        this.highlightActiveElement(activeId);
    }
    
    onDurationChange() {
        if (!this.audio) return;
        this.lblTimeTotal.textContent = this.formatTime(this.audio.duration);
    }
    
    onEnded() {
        this.isPlaying = false;
        this.reset();
        this.updatePlayPauseUI();
        this.highlightActiveElement(null);
    }
    
    updatePlayPauseUI() {
        const svg = this.btnPlayPause.querySelector('#play-pause-svg');
        if (this.isPlaying) {
            svg.innerHTML = `<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"></path>`;
            this.btnPlayPause.className = "p-3.5 rounded-full bg-red-500 hover:bg-red-400 text-white font-bold shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer";
        } else {
            svg.innerHTML = `<path d="M8 5v14l11-7z"></path>`;
            this.btnPlayPause.className = "p-3.5 rounded-full bg-cyan-500 hover:bg-cyan-400 text-black font-bold shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer";
        }
    }
}

// Auto-instantiate
window.addEventListener('DOMContentLoaded', () => {
    window.portalAudioPlayer = new PortalAudioPlayer();
});
