# 🦊 Inochi2D Avatar Library

A simple, drop-in JavaScript library for animating Inochi2D models in the browser.

## ✨ Features

- **Simple API** - Just 3 lines to get started
- **Built-in animations** - Random, idle, and custom modes
- **Mouse tracking** - Eyes follow cursor in idle mode
- **Human-like blinking** - Realistic blink timing with double-blinks
- **Manual control** - Set any parameter directly
- **TypeScript-ready** - Clean ES6 module

## 🚀 Quick Start

### 1. Include the files

```html
<!-- Your HTML file -->
<canvas id="my-canvas" width="1280" height="720"></canvas>

<script type="module">
    import { InochiAvatar } from './inochi-avatar.js';

    const avatar = new InochiAvatar('my-canvas', 'model.inp');
    await avatar.load();
    avatar.play('random');
</script>
```

### 2. That's it! 🎉

Your avatar is now animating with:
- Head movement
- Eye blinking
- Mouth talking
- Optional: tail wagging, arm movement, breathing

## 📖 API Reference

### Constructor

```javascript
const avatar = new InochiAvatar(canvasId, modelPath, options);
```

**Parameters:**
- `canvasId` (string) - ID of the canvas element
- `modelPath` (string) - Path to your `.inp` model file
- `options` (object) - Optional configuration

**Options:**
```javascript
{
    autoPlay: true,              // Start animating automatically
    defaultMode: 'random',       // 'random', 'idle', or 'custom'
    enableMouseTracking: true,   // Enable mouse tracking in idle mode
    showFPS: false,              // Log FPS to console
    onLoad: (avatar) => {},      // Called when loaded
    onError: (error) => {}       // Called on error
}
```

### Methods

#### `load(wasmPath)`
Load the WASM module and model.

```javascript
await avatar.load('./inochi_fox_demo.js');
```

#### `play(mode)`
Start animation with specified mode.

```javascript
avatar.play('random');  // Expressive random animation
avatar.play('idle');    // Subtle idle + mouse tracking
avatar.play('custom');  // Your custom animation
```

#### `stop()`
Stop the animation.

```javascript
avatar.stop();
```

#### `setParameter(name, value)`
Manually set a 1D parameter.

```javascript
avatar.setParameter('Eye:: Right:: Blink', 1.0);
```

#### `setParameter2D(name, x, y)`
Manually set a 2D parameter.

```javascript
avatar.setParameter2D('Head:: Yaw-Pitch', 0.5, -0.3);
```

#### `setCameraPosition(x, y)`
Move the camera.

```javascript
avatar.setCameraPosition(100, -50);
```

#### `setCameraZoom(scale)`
Zoom the camera.

```javascript
avatar.setCameraZoom(0.2); // Zoom in
avatar.setCameraZoom(0.1); // Zoom out
```

#### `getInfo()`
Get model metadata.

```javascript
const info = avatar.getInfo();
console.log(info.name, info.artist);
```

## 🎨 Animation Modes

### Random Mode
Expressive, lively animation with:
- Random head movements
- Looking around
- Frequent talking
- Tail wagging
- Arm movement
- Body sway

```javascript
avatar.play('random');
```

### Idle Mode
Subtle, calm animation with:
- Eyes follow mouse cursor
- Occasional blinking
- Gentle breathing
- Minimal movement

```javascript
avatar.play('idle');
```

### Custom Mode
You control everything!

```javascript
avatar.onCustomAnimate = (deltaTime, state) => {
    // Your animation logic here
    const headYaw = Math.sin(Date.now() / 1000) * 0.5;
    avatar.setParameter2D('Head:: Yaw-Pitch', headYaw, 0);
};

avatar.play('custom');
```

## 📝 Examples

### Example 1: Basic Usage

```html
<canvas id="avatar"></canvas>

<script type="module">
    import { InochiAvatar } from './inochi-avatar.js';

    const avatar = new InochiAvatar('avatar', 'model.inp', {
        autoPlay: true,
        defaultMode: 'random'
    });

    await avatar.load();
</script>
```

### Example 2: With Controls

```html
<canvas id="avatar"></canvas>
<button id="random">Random</button>
<button id="idle">Idle</button>

<script type="module">
    import { InochiAvatar } from './inochi-avatar.js';

    const avatar = new InochiAvatar('avatar', 'model.inp');
    await avatar.load();

    document.getElementById('random').onclick = () => avatar.play('random');
    document.getElementById('idle').onclick = () => avatar.play('idle');
</script>
```

### Example 3: Manual Control

```html
<canvas id="avatar"></canvas>
<input type="range" id="blink" min="0" max="1" step="0.01">

<script type="module">
    import { InochiAvatar } from './inochi-avatar.js';

    const avatar = new InochiAvatar('avatar', 'model.inp', {
        autoPlay: false
    });
    await avatar.load();

    // Custom animation with slider control
    avatar.onCustomAnimate = (dt, state) => {
        const blinkValue = document.getElementById('blink').value;
        avatar.setParameter('Eye:: Right:: Blink', blinkValue);
        avatar.setParameter('Eye:: Left:: Blink', blinkValue);
    };

    avatar.play('custom');
</script>
```

### Example 4: React Integration

```jsx
import { useEffect, useRef } from 'react';
import { InochiAvatar } from './inochi-avatar.js';

function AvatarComponent() {
    const canvasRef = useRef(null);
    const avatarRef = useRef(null);

    useEffect(() => {
        const loadAvatar = async () => {
            const avatar = new InochiAvatar('avatar-canvas', '/model.inp', {
                autoPlay: true,
                defaultMode: 'random'
            });
            await avatar.load();
            avatarRef.current = avatar;
        };

        loadAvatar();

        return () => {
            if (avatarRef.current) {
                avatarRef.current.stop();
            }
        };
    }, []);

    return (
        <div>
            <canvas id="avatar-canvas" width="1280" height="720" ref={canvasRef} />
            <button onClick={() => avatarRef.current?.play('idle')}>
                Idle Mode
            </button>
        </div>
    );
}
```

## 🎯 Parameter Names

Common parameter names (exact strings):

```javascript
// Head
'Head:: Yaw-Pitch'  // 2D - left/right, up/down

// Eyes
'Eye:: Right:: Blink'  // 1D - 0=open, 1=closed
'Eye:: Left:: Blink'
'Eye:: Right:: Move'   // 2D - eye direction
'Eye:: Left:: Move'

// Mouth
'Mouth:: Shape'  // 1D - mouth open amount
'Mouth:: Width'  // 1D - mouth width

// Body
'Body:: Roll'        // 1D - body rotation
'Body:: X:: Move'    // 1D - lateral movement
'Breath'             // 1D - breathing cycle

// Optional (may not exist in all models)
'Tail:: Move'        // 2D - tail wagging
'Arm:: Left:: Move'  // 2D - arm position
'Arm:: Right:: Move'
```

**Note:** Parameter names are **case-sensitive** and spacing matters! Use exactly as shown.

## 🔍 Finding Your Model's Parameters

### Method 1: Open in Inochi Creator
1. Open your `.inx` file in Inochi Creator
2. Bottom panel → **Parameters** tab
3. Copy the exact parameter names

### Method 2: Try in code
```javascript
const params = [
    'Head:: Yaw-Pitch',
    'Eye:: Right:: Blink',
    'Mouth:: Shape',
];

params.forEach(name => {
    if (avatar.setParameter(name, 0)) {
        console.log('✅ Found:', name);
    }
});
```

## ⚠️ Common Issues

### Model doesn't appear
- Check that `.inp` file path is correct
- Check browser console for errors
- Ensure canvas ID matches
- Try calling `avatar.load()` with full WASM path

### Parameters don't work
- Parameter names are case-sensitive
- Check spacing after `::` (should be a space)
- Not all models have all parameters
- Use `_tryParam()` to fail silently for missing params

### Animation is stuttery
- Check FPS in console: `showFPS: true`
- Reduce number of parameters being animated
- Check browser performance

## 📦 File Structure

```
your-project/
├── dist/
│   ├── inochi_fox_demo.js      # WASM bindings (from build)
│   ├── inochi_fox_demo_bg.wasm # WASM binary (from build)
│   └── model.inp                # Your Inochi2D model
├── inochi-avatar.js             # THIS LIBRARY ⭐
└── index.html                   # Your app
```

## 🛠️ Building from Source

If you need to modify the Rust/WASM layer:

```bash
# Build the WASM module
./build.sh

# Files will be in dist/
```

## 📄 License

This library wraps [Inox2D](https://github.com/Inochi2D/inox2d) which is BSD 2-Clause.

## 🤝 Contributing

Found a bug or want to add features? PRs welcome!

## 💖 Credits

- **Inochi2D** - The amazing puppet animation system
- **Luna the Foxgirl** - The community for support and feedback

---

**Made with 🦊 by the Inochi2D community**
