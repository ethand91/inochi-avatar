/**
 * Inochi2D Avatar Animation Library
 * Simple, drop-in solution for animating Inochi2D models in the browser
 *
 * Usage:
 *   const avatar = new InochiAvatar('my-canvas', 'model.inp');
 *   await avatar.load();
 *   avatar.play('random'); // or 'idle' or 'custom'
 */

export class InochiAvatar {
    constructor(canvasId, modelPath, options = {}) {
        this.canvasId = canvasId;
        this.modelPath = modelPath;
        this.model = null;
        this.isPlaying = false;
        this.animationMode = 'random';

        // Animation state
        this.state = {
            headYaw: 0,
            headPitch: 0,
            eyeBlink: 0,
            blinkTimer: 0,
            nextBlinkTime: 2 + Math.random() * 3,
            doubleBlink: false,
            targetYaw: 0,
            targetPitch: 0,
            lastTime: 0,
            frameCount: 0,
            fpsTime: 0,
        };

        // Options with defaults
        this.options = {
            autoPlay: true,
            defaultMode: 'random',
            enableMouseTracking: false,
            showFPS: false,
            onLoad: null,
            onError: null,
            ...options
        };

        // WASM module reference
        this.wasmModule = null;
    }

    /**
     * Load the WASM module and model
     */
    async load(wasmPath = './inochi_fox_demo.js') {
        try {
            console.log('[AVATAR] Loading from:', wasmPath);

            // Import WASM module
            const module = await import(wasmPath);
            console.log('[AVATAR] Module imported, initializing WASM...');
            await module.default(); // Initialize WASM
            this.wasmModule = module;
            console.log('[AVATAR] WASM initialized');

            // Load model file
            console.log('[AVATAR] Fetching model from:', this.modelPath);
            const response = await fetch(this.modelPath);
            if (!response.ok) {
                throw new Error(`Failed to load model: ${response.status} ${response.statusText}`);
            }
            const modelBytes = new Uint8Array(await response.arrayBuffer());
            console.log('[AVATAR] Model fetched:', modelBytes.length, 'bytes');

            // Create model instance
            console.log('[AVATAR] Creating InoxModel with canvas:', this.canvasId);

            // Check canvas before model creation
            const canvas = document.getElementById(this.canvasId);
            console.log('[AVATAR] Canvas before InoxModel:', canvas.width, 'x', canvas.height);
            console.log('[AVATAR] Canvas client size:', canvas.clientWidth, 'x', canvas.clientHeight);
            console.log('[AVATAR] Canvas in DOM:', document.body.contains(canvas));
            console.log('[AVATAR] Canvas display style:', window.getComputedStyle(canvas).display);

            this.model = new module.InoxModel(modelBytes, this.canvasId);
            console.log('[AVATAR] InoxModel created successfully');

            // Check WebGL state after creation
            const gl = canvas.getContext('webgl2');
            if (gl) {
                const viewport = gl.getParameter(gl.VIEWPORT);
                const clearColor = gl.getParameter(gl.COLOR_CLEAR_VALUE);
                console.log('[AVATAR] WebGL viewport after creation:', viewport);
                console.log('[AVATAR] WebGL clear color after creation:', clearColor);
            } else {
                console.warn('[AVATAR] Could not get WebGL2 context for diagnostics');
            }

            // Setup mouse tracking if enabled
            if (this.options.enableMouseTracking) {
                this._setupMouseTracking();
            }

            // Callback
            if (this.options.onLoad) {
                this.options.onLoad(this);
            }

            // Auto-play if enabled
            if (this.options.autoPlay) {
                console.log('[AVATAR] Auto-play enabled, starting mode:', this.options.defaultMode);
                this.play(this.options.defaultMode);
            }

            return this;
        } catch (error) {
            console.error('[AVATAR] Load error:', error);
            if (this.options.onError) {
                this.options.onError(error);
            } else {
                console.error('Failed to load avatar:', error);
            }
            throw error;
        }
    }

    /**
     * Start animation
     * @param {string} mode - 'random', 'idle', or 'custom'
     */
    play(mode = 'random') {
        console.log('[AVATAR] play() called with mode:', mode, 'model exists:', !!this.model);
        if (!this.model) {
            throw new Error('Model not loaded. Call load() first.');
        }

        this.animationMode = mode;
        this.isPlaying = true;

        // Initialize lastTime properly
        this.state.lastTime = performance.now();

        // Start animation loop
        requestAnimationFrame((t) => this._animate(t));
    }

    /**
     * Stop animation
     */
    stop() {
        this.isPlaying = false;
    }

    /**
     * Set a single parameter manually
     */
    setParameter(name, value) {
        if (!this.model) return false;
        return this._tryParam(name, value);
    }

    /**
     * Set a 2D parameter manually
     */
    setParameter2D(name, x, y) {
        if (!this.model) return false;
        return this._tryParam2d(name, x, y);
    }

    /**
     * Get model metadata
     */
    getInfo() {
        if (!this.model) return null;
        return {
            name: this.model.get_name(),
            artist: this.model.get_author(),
        };
    }

    /**
     * Set camera position
     */
    setCameraPosition(x, y) {
        if (this.model) {
            this.model.set_camera_position(x, y);
        }
    }

    /**
     * Set camera zoom
     */
    setCameraZoom(scale) {
        if (this.model) {
            this.model.set_camera_scale(scale);
        }
    }

    // ==================== PRIVATE METHODS ====================

    _tryParam(name, value) {
        if (!this.model || isNaN(value) || !isFinite(value)) return false;
        try {
            this.model.set_parameter(name, value);
            return true;
        } catch (e) {
            return false;
        }
    }

    _tryParam2d(name, x, y) {
        if (!this.model || isNaN(x) || !isFinite(x) || isNaN(y) || !isFinite(y)) return false;
        try {
            this.model.set_parameter_2d(name, x, y);
            return true;
        } catch (e) {
            return false;
        }
    }

    _setupMouseTracking() {
        const canvas = document.getElementById(this.canvasId);
        if (!canvas) return;

        canvas.addEventListener('mousemove', (e) => {
            if (this.animationMode === 'idle') {
                const rect = canvas.getBoundingClientRect();
                const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
                const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

                this.state.targetYaw = x * 0.8;
                this.state.targetPitch = -y * 0.6;
            }
        });
    }

    _animate(currentTime) {
        if (!this.isPlaying || !this.model) return;

        // Calculate delta time (with safety checks)
        let deltaTime = (currentTime - this.state.lastTime) / 1000;

        // Validate deltaTime
        if (!isFinite(deltaTime) || isNaN(deltaTime) || deltaTime < 0) {
            deltaTime = 0.016; // Default to ~60fps
        }

        // Cap at 100ms to prevent huge jumps
        deltaTime = Math.min(deltaTime, 0.1);

        this.state.lastTime = currentTime;

        // Update FPS
        if (this.options.showFPS) {
            this.state.frameCount++;
            this.state.fpsTime += deltaTime;
            if (this.state.fpsTime >= 1.0) {
                console.log('FPS:', Math.round(this.state.frameCount / this.state.fpsTime));
                this.state.frameCount = 0;
                this.state.fpsTime = 0;
            }
        }

        // Render frame with error handling
        try {
            if (!window._firstFrameLogged) {
                console.log('[AVATAR] First frame - mode:', this.animationMode, 'model:', !!this.model);
            }

            this.model.begin_frame();

            // Update animation based on mode
            switch (this.animationMode) {
                case 'random':
                    this._updateRandomAnimation(deltaTime);
                    break;
                case 'idle':
                    this._updateIdleAnimation(deltaTime);
                    break;
                case 'custom':
                    // User can override this in subclass or via callback
                    if (this.onCustomAnimate) {
                        this.onCustomAnimate(deltaTime, this.state);
                    }
                    break;
            }

            this.model.end_frame(deltaTime);
            this.model.draw();

            if (!window._firstFrameLogged) {
                console.log('[AVATAR] First frame complete - draw() executed');
                window._firstFrameLogged = true;
            }
        } catch (error) {
            console.error('[AVATAR] Animation error:', error);
            console.error('[AVATAR] Stack:', error.stack);
            // Don't stop animation, just skip this frame
        }

        requestAnimationFrame((t) => this._animate(t));
    }

    _updateBlink(deltaTime) {
        this.state.blinkTimer += deltaTime;

        if (this.state.blinkTimer >= this.state.nextBlinkTime) {
            this.state.eyeBlink = 1.0;
            this.state.blinkTimer = 0;

            // 20% chance of double blink
            if (Math.random() < 0.2) {
                this.state.doubleBlink = true;
                this.state.nextBlinkTime = 0.15;
            } else {
                this.state.doubleBlink = false;
                this.state.nextBlinkTime = 2 + Math.random() * 4;
            }
        }

        // Fast blink speed
        this.state.eyeBlink = Math.max(0, this.state.eyeBlink - deltaTime * 15);
    }

    _updateRandomAnimation(deltaTime) {
        const time = performance.now() / 1000;

        // Expressive eye movement patterns
        if (Math.random() < 0.015) {
            const pattern = Math.random();
            if (pattern < 0.25) {
                this.state.targetYaw = (Math.random() - 0.5) * 1.4;
                this.state.targetPitch = (Math.random() - 0.5) * 0.6;
            } else if (pattern < 0.5) {
                this.state.targetYaw = Math.sin(time * 0.4) * 0.9;
                this.state.targetPitch = Math.cos(time * 0.3) * 0.4;
            } else if (pattern < 0.75) {
                this.state.targetYaw = (Math.random() - 0.5) * 0.5;
                this.state.targetPitch = (Math.random() < 0.5 ? 0.3 : -0.3);
            } else {
                this.state.targetYaw = (Math.random() - 0.5) * 0.2;
                this.state.targetPitch = (Math.random() - 0.5) * 0.15;
            }
        }

        // Smooth eye tracking
        this.state.headYaw += (this.state.targetYaw - this.state.headYaw) * deltaTime * 2.8;
        this.state.headPitch += (this.state.targetPitch - this.state.headPitch) * deltaTime * 2.8;

        // Update blinking
        this._updateBlink(deltaTime);

        // Calculate other animations
        const breathCycle = Math.sin(time * 0.6) * 0.5 + 0.5;
        const bodyRoll = Math.sin(time * 0.4) * 0.15;
        const tailX = Math.sin(time * 1.2) * 0.6;
        const tailY = Math.cos(time * 1.8) * 0.4;
        const mouthShape = Math.sin(time * 2) * 0.5 + 0.5;
        const mouthWidth = Math.sin(time * 1.5) * 0.5 + 0.5;
        const armLeftX = Math.sin(time * 0.5) * 0.3;
        const armLeftY = Math.cos(time * 0.7) * 0.2;
        const armRightX = Math.cos(time * 0.5) * 0.3;
        const armRightY = Math.sin(time * 0.7) * 0.2;
        const bodyX = Math.sin(time * 0.3) * 0.1;

        // Apply parameters (safe subset that works)
        this._tryParam2d('Head:: Yaw-Pitch', this.state.headYaw, this.state.headPitch);
        this._tryParam('Eye:: Right:: Blink', this.state.eyeBlink);
        this._tryParam('Eye:: Left:: Blink', this.state.eyeBlink);
        this._tryParam('Mouth:: Shape', mouthShape);
        this._tryParam('Mouth:: Width', mouthWidth);

        // Optional - may not work on all models
        this._tryParam('Body:: Roll', bodyRoll);
        this._tryParam('Body:: X:: Move', bodyX);
        this._tryParam('Breath', breathCycle);
        this._tryParam2d('Tail:: Move', tailX, tailY);
        this._tryParam2d('Arm:: Left:: Move', armLeftX, armLeftY);
        this._tryParam2d('Arm:: Right:: Move', armRightX, armRightY);
        this._tryParam2d('Eye:: Right:: Move', this.state.headYaw * 0.6, this.state.headPitch * 0.6);
        this._tryParam2d('Eye:: Left:: Move', this.state.headYaw * 0.6, this.state.headPitch * 0.6);
    }

    _updateIdleAnimation(deltaTime) {
        const time = performance.now() / 1000;

        // Smooth mouse tracking for eyes
        this.state.headYaw += (this.state.targetYaw * 0.7 - this.state.headYaw) * deltaTime * 6;
        this.state.headPitch += (this.state.targetPitch * 0.7 - this.state.headPitch) * deltaTime * 6;

        // Update blinking
        this._updateBlink(deltaTime);

        // Gentle breathing and movement
        const breathCycle = Math.sin(time * 0.5) * 0.5 + 0.5;
        const bodyRoll = Math.sin(time * 0.3) * 0.08;
        const bodyX = Math.sin(time * 0.25) * 0.05;
        const tailX = Math.sin(time * 0.8) * 0.3;
        const tailY = Math.cos(time * 1.2) * 0.2;
        const mouthShape = Math.sin(time * 1.5) * 0.25 + 0.25;
        const mouthWidth = Math.sin(time * 1.2) * 0.15 + 0.15;

        // Apply parameters
        this._tryParam2d('Head:: Yaw-Pitch', this.state.headYaw, this.state.headPitch);
        this._tryParam('Eye:: Right:: Blink', this.state.eyeBlink);
        this._tryParam('Eye:: Left:: Blink', this.state.eyeBlink);
        this._tryParam('Mouth:: Shape', mouthShape);
        this._tryParam('Mouth:: Width', mouthWidth);

        // Optional parameters
        this._tryParam('Body:: Roll', bodyRoll);
        this._tryParam('Body:: X:: Move', bodyX);
        this._tryParam('Breath', breathCycle);
        this._tryParam2d('Tail:: Move', tailX, tailY);
        this._tryParam2d('Eye:: Right:: Move', this.state.headYaw * 0.8, this.state.headPitch * 0.8);
        this._tryParam2d('Eye:: Left:: Move', this.state.headYaw * 0.8, this.state.headPitch * 0.8);
    }
}

// ==================== PRESETS ====================

/**
 * Animation presets you can use
 */
export const AnimationPresets = {
    RANDOM: 'random',
    IDLE: 'idle',
    CUSTOM: 'custom',
};

/**
 * Helper to create avatar with common options
 */
export function createAvatar(canvasId, modelPath, options = {}) {
    return new InochiAvatar(canvasId, modelPath, options);
}
