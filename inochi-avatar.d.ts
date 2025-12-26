/**
 * Inochi2D Avatar Animation Library
 * TypeScript Definitions
 */

export interface AvatarOptions {
  /** Start animating automatically after load (default: true) */
  autoPlay?: boolean;
  /** Default animation mode (default: 'random') */
  defaultMode?: 'random' | 'idle' | 'custom';
  /** Enable mouse tracking in idle mode (default: true) */
  enableMouseTracking?: boolean;
  /** Show FPS in console (default: false) */
  showFPS?: boolean;
  /** Callback when avatar is loaded */
  onLoad?: (avatar: InochiAvatar) => void;
  /** Callback when error occurs */
  onError?: (error: Error) => void;
}

export interface AvatarState {
  headYaw: number;
  headPitch: number;
  eyeBlink: number;
  blinkTimer: number;
  nextBlinkTime: number;
  doubleBlink: boolean;
  targetYaw: number;
  targetPitch: number;
  lastTime: number;
  frameCount: number;
  fpsTime: number;
}

export interface AvatarInfo {
  name: string;
  artist: string;
}

export type AnimationMode = 'random' | 'idle' | 'custom';

export type CustomAnimationCallback = (deltaTime: number, state: AvatarState) => void;

/**
 * Inochi2D Avatar Animation Class
 *
 * @example
 * ```typescript
 * const avatar = new InochiAvatar('my-canvas', 'model.inp');
 * await avatar.load();
 * avatar.play('random');
 * ```
 */
export class InochiAvatar {
  /**
   * Create a new Inochi2D avatar
   *
   * @param canvasId - ID of the canvas element
   * @param modelPath - Path to the .inp model file
   * @param options - Configuration options
   */
  constructor(canvasId: string, modelPath: string, options?: AvatarOptions);

  /**
   * Load the WASM module and model
   *
   * @param wasmPath - Path to the WASM JS module (default: './inochi_fox_demo.js')
   * @returns Promise resolving to the avatar instance
   */
  load(wasmPath?: string): Promise<InochiAvatar>;

  /**
   * Start animation
   *
   * @param mode - Animation mode: 'random', 'idle', or 'custom'
   */
  play(mode?: AnimationMode): void;

  /**
   * Stop animation
   */
  stop(): void;

  /**
   * Set a single parameter value
   *
   * @param name - Parameter name (e.g., "Eye:: Right:: Blink")
   * @param value - Parameter value (typically 0-1)
   * @returns true if parameter was set successfully
   */
  setParameter(name: string, value: number): boolean;

  /**
   * Set a 2D parameter value
   *
   * @param name - Parameter name (e.g., "Head:: Yaw-Pitch")
   * @param x - X value
   * @param y - Y value
   * @returns true if parameter was set successfully
   */
  setParameter2D(name: string, x: number, y: number): boolean;

  /**
   * Get model metadata
   *
   * @returns Model information or null if not loaded
   */
  getInfo(): AvatarInfo | null;

  /**
   * Set camera position
   *
   * @param x - X position
   * @param y - Y position
   */
  setCameraPosition(x: number, y: number): void;

  /**
   * Set camera zoom level
   *
   * @param scale - Zoom scale (e.g., 0.15 for default, 0.25 for zoomed in)
   */
  setCameraZoom(scale: number): void;

  /**
   * Custom animation callback (set this to provide your own animation)
   * Only called when in 'custom' mode
   */
  onCustomAnimate?: CustomAnimationCallback;
}

/**
 * Animation preset constants
 */
export const AnimationPresets: {
  RANDOM: 'random';
  IDLE: 'idle';
  CUSTOM: 'custom';
};

/**
 * Helper function to create an avatar with common options
 *
 * @param canvasId - Canvas element ID
 * @param modelPath - Path to .inp model file
 * @param options - Configuration options
 * @returns New InochiAvatar instance
 */
export function createAvatar(
  canvasId: string,
  modelPath: string,
  options?: AvatarOptions
): InochiAvatar;
