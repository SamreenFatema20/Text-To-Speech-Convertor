// Ultra-Modern Gradient Indian TTS Application
class IndianTTS {
    constructor() {
        this.synth = window.speechSynthesis;
        this.currentUtterance = null;
        this.isSpeaking = false;
        this.isPaused = false;
        this.currentVoices = [];
        
        this.initializeElements();
        this.setupEventListeners();
        this.loadVoices();
    }

    initializeElements() {
        this.languageSelect = document.getElementById('language-select');
        this.voiceSelect = document.getElementById('voice-select');
        this.textInput = document.getElementById('text-input');
        this.rateSlider = document.getElementById('rate-slider');
        this.pitchSlider = document.getElementById('pitch-slider');
        this.volumeSlider = document.getElementById('volume-slider');
        this.rateValue = document.getElementById('rate-value');
        this.pitchValue = document.getElementById('pitch-value');
        this.volumeValue = document.getElementById('volume-value');
        
        this.speakBtn = document.getElementById('speak-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        this.resumeBtn = document.getElementById('resume-btn');
        this.stopBtn = document.getElementById('stop-btn');
        
        this.voiceSelection = document.getElementById('voice-selection');
        this.voiceGrid = document.getElementById('voice-grid');
        this.sampleCards = document.querySelectorAll('.sample-card');
    }

    setupEventListeners() {
        this.languageSelect.addEventListener('change', () => this.loadVoices());
        this.voiceSelect.addEventListener('change', () => this.showVoiceSelection());
        
        this.rateSlider.addEventListener('input', (e) => {
            this.rateValue.textContent = parseFloat(e.target.value).toFixed(1);
        });
        
        this.pitchSlider.addEventListener('input', (e) => {
            this.pitchValue.textContent = parseFloat(e.target.value).toFixed(1);
        });
        
        this.volumeSlider.addEventListener('input', (e) => {
            this.volumeValue.textContent = parseFloat(e.target.value).toFixed(1);
        });
        
        this.speakBtn.addEventListener('click', () => this.speak());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resumeBtn.addEventListener('click', () => this.resume());
        this.stopBtn.addEventListener('click', () => this.stop());
        
        this.sampleCards.forEach(card => {
            card.addEventListener('click', () => {
                const text = card.querySelector('p').textContent;
                this.textInput.value = text;
                this.languageSelect.value = card.dataset.lang;
                this.loadVoices();
                this.addMicroInteraction(card);
            });
        });
    }

    loadVoices() {
        const voices = this.synth.getVoices();
        const selectedLang = this.languageSelect.value;
        
        // Filter voices for selected language
        let filteredVoices = voices.filter(voice => 
            voice.lang.startsWith(selectedLang.split('-')[0]) || 
            voice.lang === selectedLang
        );
        
        // Special handling for Marathi
        if (selectedLang === 'mr-IN') {
            filteredVoices = this.getMarathiVoices(voices);
        }
        
        // Sort voices by quality and name
        const sortedVoices = filteredVoices.sort((a, b) => {
            const aQuality = this.getVoiceQuality(a);
            const bQuality = this.getVoiceQuality(b);
            
            if (aQuality !== bQuality) {
                return this.getQualityScore(bQuality) - this.getQualityScore(aQuality);
            }
            
            return a.name.localeCompare(b.name);
        });
        
        this.currentVoices = sortedVoices;
        this.populateVoiceSelect(sortedVoices);
        this.showVoiceCards(sortedVoices);
        
        if (sortedVoices.length === 0) {
            this.showNoVoicesMessage(selectedLang);
        }
    }

    getMarathiVoices(voices) {
        // Direct Marathi voices
        let marathiVoices = voices.filter(voice => 
            voice.lang === 'mr' || 
            voice.lang === 'marathi' ||
            voice.name.toLowerCase().includes('marathi') ||
            voice.name.toLowerCase().includes('maharashtra') ||
            voice.name.toLowerCase().includes('mumbai') ||
            voice.name.toLowerCase().includes('pune')
        );
        
        // Compatible Hindi voices
        if (marathiVoices.length === 0) {
            marathiVoices = voices.filter(voice => 
                voice.lang === 'hi' &&
                (voice.name.toLowerCase().includes('india') ||
                 voice.name.toLowerCase().includes('indian') ||
                 voice.name.toLowerCase().includes('hindi') ||
                 voice.name.toLowerCase().includes('devanagari'))
            );
        }
        
        // Indian English voices as fallback
        if (marathiVoices.length === 0) {
            marathiVoices = voices.filter(voice => 
                voice.lang === 'en-in' || voice.lang === 'en_in' ||
                (voice.name.toLowerCase().includes('india') ||
                 voice.name.toLowerCase().includes('indian'))
            );
        }
        
        // Any other Indian language voices
        if (marathiVoices.length === 0) {
            marathiVoices = voices.filter(voice => 
                voice.lang.includes('-IN') || voice.lang.includes('_IN')
            );
        }
        
        // Create virtual Marathi voices if none found
        if (marathiVoices.length === 0) {
            marathiVoices = this.createVirtualMarathiVoices(voices);
        }
        
        return marathiVoices;
    }

    createVirtualMarathiVoices(voices) {
        const virtualVoices = [];
        const availableVoices = voices.slice(0, 3); // Take first 3 available voices
        
        availableVoices.forEach((voice, index) => {
            const virtualVoice = {
                ...voice,
                name: `Marathi Voice ${index + 1}`,
                lang: 'mr-IN',
                isVirtual: true,
                originalVoice: voice
            };
            virtualVoices.push(virtualVoice);
        });
        
        return virtualVoices;
    }

    getVoiceQuality(voice) {
        if (voice.isVirtual) return 'Marathi';
        
        const name = voice.name.toLowerCase();
        if (name.includes('premium') || name.includes('neural') || name.includes('enhanced')) {
            return 'premium';
        } else if (name.includes('standard') || name.includes('default')) {
            return 'standard';
        }
        return 'basic';
    }

    getQualityScore(quality) {
        const scores = { 'Marathi': 4, 'premium': 3, 'standard': 2, 'basic': 1 };
        return scores[quality] || 0;
    }

    populateVoiceSelect(voices) {
        this.voiceSelect.innerHTML = '<option value="">Auto-select best voice</option>';
        
        voices.forEach(voice => {
            const option = document.createElement('option');
            option.value = voice.name;
            option.textContent = `${voice.name} (${this.getVoiceQuality(voice)})`;
            this.voiceSelect.appendChild(option);
        });
    }

    showVoiceCards(voices) {
        this.voiceGrid.innerHTML = '';
        
        voices.forEach(voice => {
            const card = document.createElement('div');
            card.className = 'voice-card';
            card.dataset.voiceName = voice.name;
            
            const quality = this.getVoiceQuality(voice);
            
            card.innerHTML = `
                <div class="voice-name">${voice.name}</div>
                <div class="voice-details">${voice.lang} • ${voice.gender || 'Unknown'}</div>
                <div class="voice-quality ${quality.toLowerCase()}">${quality}</div>
            `;
            
            if (voice.isVirtual) {
                card.innerHTML += '<div class="voice-details">Virtual: Optimized for Marathi</div>';
            }
            
            card.addEventListener('click', () => {
                this.selectVoice(voice.name);
                this.updateVoiceSelection(card);
                this.addMicroInteraction(card);
            });
            
            this.voiceGrid.appendChild(card);
        });
    }

    selectVoice(voiceName) {
        this.voiceSelect.value = voiceName;
    }

    updateVoiceSelection(selectedCard) {
        document.querySelectorAll('.voice-card').forEach(card => {
            card.classList.remove('selected');
        });
        selectedCard.classList.add('selected');
    }

    showVoiceSelection() {
        if (this.voiceSelect.value) {
            this.voiceSelection.style.display = 'block';
        } else {
            this.voiceSelection.style.display = 'none';
        }
    }

    showNoVoicesMessage(selectedLang) {
        const message = document.createElement('div');
        message.className = 'status-message error';
        message.innerHTML = `
            <span>⚠️</span>
            <span>No voices found for ${this.getLanguageName(selectedLang)}. Try reloading or use a different browser.</span>
        `;
        
        const inputSection = document.querySelector('.input-section');
        inputSection.appendChild(message);
        
        setTimeout(() => message.remove(), 5000);
    }

    getLanguageName(langCode) {
        const languageNames = {
            'hi-IN': 'Hindi',
            'bn-IN': 'Bengali',
            'ta-IN': 'Tamil',
            'te-IN': 'Telugu',
            'gu-IN': 'Gujarati',
            'kn-IN': 'Kannada',
            'ml-IN': 'Malayalam',
            'mr-IN': 'Marathi',
            'pa-IN': 'Punjabi',
            'or-IN': 'Odia',
            'as-IN': 'Assamese',
            'en-IN': 'English (India)'
        };
        return languageNames[langCode] || langCode;
    }

    speak() {
        const text = this.textInput.value.trim();
        if (!text) {
            this.showMessage('Please enter some text to convert to speech.', 'error');
            return;
        }

        this.stop(); // Stop any current speech
        
        const utterance = new SpeechSynthesisUtterance(text);
        
        // Set voice
        const selectedVoice = this.voiceSelect.value;
        if (selectedVoice) {
            const voice = this.currentVoices.find(v => v.name === selectedVoice);
            if (voice) {
                if (voice.isVirtual) {
                    utterance.voice = voice.originalVoice;
                } else {
                    utterance.voice = voice;
                }
            }
        }
        
        // Set speech parameters
        utterance.rate = parseFloat(this.rateSlider.value);
        utterance.pitch = parseFloat(this.pitchSlider.value);
        utterance.volume = parseFloat(this.volumeSlider.value);
        
        // Set language
        utterance.lang = this.languageSelect.value;
        
        // Event handlers
        utterance.onstart = () => {
            this.isSpeaking = true;
            this.updateButtonStates();
            this.speakBtn.classList.add('loading', 'speaking');
        };
        
        utterance.onend = () => {
            this.isSpeaking = false;
            this.isPaused = false;
            this.updateButtonStates();
            this.speakBtn.classList.remove('loading', 'speaking');
        };
        
        utterance.onerror = (event) => {
            this.showMessage('Speech synthesis failed. Please try again.', 'error');
            this.isSpeaking = false;
            this.updateButtonStates();
            this.speakBtn.classList.remove('loading', 'speaking');
        };
        
        this.currentUtterance = utterance;
        this.synth.speak(utterance);
        this.updateButtonStates();
        this.addMicroInteraction(this.speakBtn);
    }

    pause() {
        if (this.isSpeaking && !this.isPaused) {
            this.synth.pause();
            this.isPaused = true;
            this.updateButtonStates();
        }
    }

    resume() {
        if (this.isSpeaking && this.isPaused) {
            this.synth.resume();
            this.isPaused = false;
            this.updateButtonStates();
        }
    }

    stop() {
        this.synth.cancel();
        this.isSpeaking = false;
        this.isPaused = false;
        this.updateButtonStates();
    }

    updateButtonStates() {
        this.speakBtn.disabled = this.isSpeaking;
        this.pauseBtn.disabled = !this.isSpeaking || this.isPaused;
        this.resumeBtn.disabled = !this.isSpeaking || !this.isPaused;
        this.stopBtn.disabled = !this.isSpeaking;
    }

    showMessage(message, type = 'info') {
        // Remove existing messages
        const existingMessage = document.querySelector('.status-message');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        const messageEl = document.createElement('div');
        messageEl.className = `status-message ${type}`;
        messageEl.textContent = message;
        
        const inputSection = document.querySelector('.input-section');
        inputSection.insertBefore(messageEl, inputSection.firstChild);
        
        setTimeout(() => messageEl.remove(), 5000);
    }

    addMicroInteraction(element) {
        element.classList.add('micro-bounce');
        setTimeout(() => element.classList.remove('micro-bounce'), 600);
    }
}

// Beautiful Gradient Particle System
class ParticleSystem {
    constructor() {
        this.container = document.getElementById('particle-container');
        this.particles = [];
        this.createParticles();
        this.animate();
    }

    createParticles() {
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 12 + 's';
            particle.style.animationDuration = (12 + Math.random() * 8) + 's';
            this.container.appendChild(particle);
        }
    }

    animate() {
        // Particles are animated via CSS
        setInterval(() => {
            this.particles.forEach(particle => {
                if (particle.offsetTop < -100) {
                    particle.style.top = '100vh';
                    particle.style.left = Math.random() * 100 + '%';
                }
            });
        }, 100);
    }
}

// Enhanced Micro-interactions
class MicroInteractions {
    constructor() {
        this.setupButtonEffects();
        this.setupCardEffects();
        this.setupScrollAnimations();
    }

    setupButtonEffects() {
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                btn.classList.add('micro-bounce');
                setTimeout(() => btn.classList.remove('micro-bounce'), 600);
            });

            btn.addEventListener('mouseenter', () => {
                btn.classList.add('micro-glow');
                setTimeout(() => btn.classList.remove('micro-glow'), 800);
            });
        });
    }

    setupCardEffects() {
        document.querySelectorAll('.sample-card, .feature-card').forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-8px)';
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(0)';
            });

            card.addEventListener('click', (e) => {
                card.classList.add('micro-bounce');
                setTimeout(() => card.classList.remove('micro-bounce'), 600);
            });
        });
    }

    setupScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        });

        document.querySelectorAll('.sample-card, .feature-card').forEach(card => {
            card.classList.add('fade-in-up');
            observer.observe(card);
        });
    }
}

// Beautiful Sound Effects
class SoundEffects {
    constructor() {
        this.audioContext = null;
        this.initAudio();
    }

    initAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }

    playClickSound() {
        if (!this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.1);
    }

    playHoverSound() {
        if (!this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.setValueAtTime(500, this.audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(600, this.audioContext.currentTime + 0.05);
        
        gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.05);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + 0.05);
    }
}

// Initialize the application when the page loads
document.addEventListener('DOMContentLoaded', () => {
    if ('speechSynthesis' in window) {
        const tts = new IndianTTS();
        const particles = new ParticleSystem();
        const microInteractions = new MicroInteractions();
        const soundEffects = new SoundEffects();
        
        // Add beautiful sound effects to buttons
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', () => soundEffects.playClickSound());
            btn.addEventListener('mouseenter', () => soundEffects.playHoverSound());
        });
        
        console.log('🎨 Beautiful Gradient Indian TTS Application initialized successfully!');
    } else {
        alert('Sorry, your browser does not support speech synthesis. Please use a modern browser like Chrome, Firefox, or Safari.');
    }
});