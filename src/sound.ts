export class SoundManager {
    private audioContext: AudioContext | null = null;
    private enabled: boolean = true;
    private masterVolume: number = 0.3;

    constructor() {
        // AudioContext will be created on first user interaction
    }

    private initAudioContext(): void {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
    }

    public toggle(): boolean {
        this.enabled = !this.enabled;
        return this.enabled;
    }

    public isEnabled(): boolean {
        return this.enabled;
    }

    private playTone(
        frequency: number,
        duration: number,
        type: OscillatorType = 'sine',
        volume: number = this.masterVolume,
        attack: number = 0.01,
        decay: number = 0.1
    ): void {
        if (!this.enabled) return;
        this.initAudioContext();
        if (!this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);

        // ADSR envelope
        const now = this.audioContext.currentTime;
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(volume, now + attack);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration - decay);
        gainNode.gain.linearRampToValueAtTime(0, now + duration);

        oscillator.start(now);
        oscillator.stop(now + duration);
    }

    private playChord(frequencies: number[], duration: number, type: OscillatorType = 'sine'): void {
        frequencies.forEach((freq, index) => {
            setTimeout(() => {
                this.playTone(freq, duration, type, this.masterVolume / frequencies.length);
            }, index * 30);
        });
    }

    public playPlace(): void {
        // Satisfying "pop" sound for placing a piece
        this.playTone(800, 0.1, 'sine', 0.2);
        setTimeout(() => this.playTone(600, 0.1, 'sine', 0.15), 50);
    }

    public playFlip(): void {
        // Quick flip sound
        this.playTone(400, 0.08, 'triangle', 0.15);
        setTimeout(() => this.playTone(500, 0.08, 'triangle', 0.1), 40);
    }

    public playCapture(): void {
        // Multiple captures - ascending tones
        const frequencies = [300, 400, 500, 600];
        frequencies.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.1, 'sine', 0.12), i * 60);
        });
    }

    public playInvalidMove(): void {
        // Low buzzer sound
        this.playTone(150, 0.15, 'sawtooth', 0.1);
        setTimeout(() => this.playTone(100, 0.1, 'sawtooth', 0.08), 100);
    }

    public playAIMove(): void {
        // Futuristic "computer" sound
        this.playTone(1200, 0.05, 'square', 0.08);
        setTimeout(() => this.playTone(800, 0.08, 'sine', 0.1), 50);
        setTimeout(() => this.playTone(1000, 0.1, 'sine', 0.12), 100);
    }

    public playGameStart(): void {
        // Energetic startup sequence
        const frequencies = [262, 330, 392, 523]; // C major chord ascending
        frequencies.forEach((freq, i) => {
            setTimeout(() => this.playTone(freq, 0.2, 'sine', 0.2), i * 100);
        });
    }

    public playWin(): void {
        // Triumphant fanfare
        const sequence = [
            { freq: 523, delay: 0 },    // C5
            { freq: 659, delay: 150 },  // E5
            { freq: 784, delay: 300 },  // G5
            { freq: 1047, delay: 450 }, // C6
        ];
        sequence.forEach(note => {
            setTimeout(() => this.playTone(note.freq, 0.3, 'sine', 0.25), note.delay);
        });
        // Final chord
        setTimeout(() => {
            this.playChord([523, 659, 784, 1047], 0.5, 'sine');
        }, 600);
    }

    public playLose(): void {
        // Descending sad tones
        const sequence = [
            { freq: 400, delay: 0 },
            { freq: 350, delay: 200 },
            { freq: 300, delay: 400 },
            { freq: 200, delay: 600 },
        ];
        sequence.forEach(note => {
            setTimeout(() => this.playTone(note.freq, 0.3, 'triangle', 0.2), note.delay);
        });
    }

    public playTie(): void {
        // Neutral sound
        this.playTone(440, 0.2, 'sine', 0.2);
        setTimeout(() => this.playTone(440, 0.3, 'sine', 0.15), 250);
    }

    public playHover(): void {
        // Subtle hover feedback
        this.playTone(1000, 0.03, 'sine', 0.05);
    }

    public playSkipTurn(): void {
        // Whoosh sound for skipped turn
        this.playTone(600, 0.1, 'sine', 0.1);
        setTimeout(() => this.playTone(400, 0.15, 'sine', 0.08), 100);
    }
}
