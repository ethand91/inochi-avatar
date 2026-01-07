use wasm_bindgen::prelude::*;
use glam::{vec2, Vec2};

use inox2d::formats::inp::parse_inp;
use inox2d::puppet::Puppet;
use inox2d::render::InoxRendererExt;
use inox2d_opengl::OpenglRenderer;

// Panic hook for better error messages in browser console
#[wasm_bindgen(start)]
pub fn init_panic_hook() {
    console_error_panic_hook::set_once();
    tracing_wasm::set_as_global_default();
}

/// Main model wrapper that manages the Inochi2D puppet and renderer
#[wasm_bindgen]
pub struct InoxModel {
    puppet: Puppet,
    renderer: OpenglRenderer,
}

#[wasm_bindgen]
impl InoxModel {
    /// Load a model from bytes
    ///
    /// # Arguments
    /// * `bytes` - Raw .inp file data (Uint8Array from JS)
    /// * `canvas_id` - HTML canvas element ID
    #[wasm_bindgen(constructor)]
    pub fn new(bytes: &[u8], canvas_id: &str) -> Result<InoxModel, JsValue> {
        tracing::info!("Creating InoxModel from {} bytes", bytes.len());

        // Get WebGL2 context from canvas
        let canvas = web_sys::window()
            .ok_or("No window found")?
            .document()
            .ok_or("No document found")?
            .get_element_by_id(canvas_id)
            .ok_or_else(|| format!("Canvas '{}' not found", canvas_id))?
            .dyn_into::<web_sys::HtmlCanvasElement>()?;

        // Request WebGL2 with stencil buffer (CRITICAL for masking to work)
        // ONLY stencil - matching official inox2d example!
        let context_options = js_sys::Object::new();
        js_sys::Reflect::set(&context_options, &"stencil".into(), &true.into())?;

        let gl = canvas
            .get_context_with_context_options("webgl2", &context_options)?
            .ok_or("Failed to get WebGL2 context - browser may not support it")?
            .dyn_into::<web_sys::WebGl2RenderingContext>()?;

        let gl_context = glow::Context::from_webgl2_context(gl);

        // Parse INP file
        tracing::info!("Parsing INP file...");
        let mut model = parse_inp(bytes)
            .map_err(|e| JsValue::from_str(&format!("Parse error: {:?}", e)))?;

        tracing::info!("Puppet loaded: {:?}", model.puppet.meta.name);

        // Initialize puppet systems in correct order
        model.puppet.init_transforms();
        model.puppet.init_rendering();
        model.puppet.init_params();
        model.puppet.init_physics();

        // Create OpenGL renderer
        tracing::info!("Initializing OpenGL renderer...");
        let mut renderer = OpenglRenderer::new(gl_context, &model)
            .map_err(|e| JsValue::from_str(&format!("Renderer error: {:?}", e)))?;

        // Extract puppet after renderer is created
        let puppet = model.puppet;

        // Set default camera
        renderer.camera.scale = Vec2::splat(0.15);
        renderer.camera.position = vec2(0.0, 0.0);

        // Initialize viewport with canvas dimensions
        let width = canvas.width();
        let height = canvas.height();
        tracing::info!("Setting viewport to {}x{}", width, height);
        renderer.resize(width, height);

        tracing::info!("InoxModel created successfully!");
        Ok(InoxModel { puppet, renderer })
    }

    /// Set a 1D parameter value
    ///
    /// # Arguments
    /// * `name` - Parameter name (e.g., "Eye::Blink")
    /// * `value` - Float value
    pub fn set_parameter(&mut self, name: &str, value: f32) -> Result<(), JsValue> {
        self.puppet
            .param_ctx
            .as_mut()
            .ok_or("Param context not initialized")?
            .set(name, vec2(value, 0.0))
            .map_err(|e| JsValue::from_str(&format!("{:?}", e)))
    }

    /// Set a 2D parameter value
    ///
    /// # Arguments
    /// * `name` - Parameter name (e.g., "Head:: Yaw-Pitch")
    /// * `x` - X value
    /// * `y` - Y value
    pub fn set_parameter_2d(&mut self, name: &str, x: f32, y: f32) -> Result<(), JsValue> {
        self.puppet
            .param_ctx
            .as_mut()
            .ok_or("Param context not initialized")?
            .set(name, vec2(x, y))
            .map_err(|e| JsValue::from_str(&format!("{:?}", e)))
    }

    /// Get all parameter names as array of strings
    pub fn get_parameter_names(&self) -> Vec<JsValue> {
        // Note: params field is private, so we return an empty list for now
        // You can add parameters if the model supports public access
        Vec::new()
    }

    /// Begin a new frame (prepares puppet for parameter updates)
    pub fn begin_frame(&mut self) {
        // Clear BEFORE begin_frame - matching official example!
        self.renderer.clear();
        self.puppet.begin_frame();
    }

    /// End frame and apply physics simulation
    ///
    /// # Arguments
    /// * `delta_time` - Time since last frame in seconds
    pub fn end_frame(&mut self, delta_time: f32) {
        self.puppet.end_frame(delta_time);
    }

    /// Render the puppet to the canvas
    pub fn draw(&self) {
        // Don't clear here - we do it in begin_frame() now!
        self.renderer.on_begin_draw(&self.puppet);
        self.renderer.draw(&self.puppet);
        self.renderer.on_end_draw(&self.puppet);
    }

    /// Set camera zoom level
    pub fn set_camera_scale(&mut self, scale: f32) {
        self.renderer.camera.scale = Vec2::splat(scale);
    }

    /// Set camera position
    pub fn set_camera_position(&mut self, x: f32, y: f32) {
        self.renderer.camera.position = vec2(x, y);
    }

    /// Resize viewport (call when canvas size changes)
    pub fn resize(&mut self, width: u32, height: u32) {
        self.renderer.resize(width, height);
    }

    /// Get model name
    pub fn get_name(&self) -> String {
        self.puppet.meta.name.clone().unwrap_or_else(|| "Unknown".to_string())
    }

    /// Get model author
    pub fn get_author(&self) -> String {
        self.puppet.meta.artist.clone().unwrap_or_else(|| "Unknown".to_string())
    }
}
