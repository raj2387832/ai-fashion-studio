import express from "express";
import cors from "cors";
import crypto from "crypto";
import path from "path";
import { fileURLToPath } from "url";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { GoogleGenAI, Modality } from "@google/genai";
import pg from "pg";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json({ limit: "50mb" }));

const KEY_FILE = ".gemini-key.json";

const DEFAULT_ADMIN = {
  email: "admin@aifashionstudio.com",
  password: "thewordofworldisthewayofliVING123@#",
  id: "00000000-0000-0000-0000-000000000001",
  full_name: "Super Admin",
};

const adminTokens = new Set();

function generateToken() {
  return crypto.randomBytes(48).toString("hex");
}

app.post("/api/admin-login", (req, res) => {
  const { email, password } = req.body;
  if (email === DEFAULT_ADMIN.email && password === DEFAULT_ADMIN.password) {
    const token = generateToken();
    adminTokens.add(token);
    return res.json({
      success: true,
      token,
      user: {
        id: DEFAULT_ADMIN.id,
        email: DEFAULT_ADMIN.email,
        user_metadata: { full_name: DEFAULT_ADMIN.full_name },
      },
    });
  }
  return res.status(401).json({ error: "Invalid credentials" });
});

app.post("/api/admin-logout", (req, res) => {
  const token = req.headers["x-admin-token"];
  if (token) adminTokens.delete(token);
  res.json({ success: true });
});

app.get("/api/admin-session", (req, res) => {
  const token = req.headers["x-admin-token"];
  if (token && adminTokens.has(token)) {
    return res.json({
      valid: true,
      user: {
        id: DEFAULT_ADMIN.id,
        email: DEFAULT_ADMIN.email,
        user_metadata: { full_name: DEFAULT_ADMIN.full_name },
      },
    });
  }
  res.json({ valid: false });
});

function getApiKey() {
  if (process.env.AI_INTEGRATIONS_GEMINI_API_KEY) return process.env.AI_INTEGRATIONS_GEMINI_API_KEY;
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
  try {
    if (existsSync(KEY_FILE)) {
      const data = JSON.parse(readFileSync(KEY_FILE, "utf8"));
      if (data.key) return data.key;
    }
  } catch {}
  return null;
}

function getGeminiClient() {
  if (process.env.AI_INTEGRATIONS_GEMINI_API_KEY && process.env.AI_INTEGRATIONS_GEMINI_BASE_URL) {
    return new GoogleGenAI({
      apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY,
      httpOptions: {
        apiVersion: "",
        baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL,
      },
    });
  }
  const key = getApiKey();
  if (key) {
    return new GoogleGenAI({ apiKey: key });
  }
  return null;
}

function saveApiKey(key) {
  writeFileSync(KEY_FILE, JSON.stringify({ key }), "utf8");
}

app.post("/api/save-api-key", (req, res) => {
  try {
    const { key } = req.body;
    if (!key || typeof key !== "string" || !key.trim()) {
      return res.status(400).json({ error: "API key is required" });
    }
    saveApiKey(key.trim());
    console.log("Gemini API key saved via admin panel");
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/api-key-status", (req, res) => {
  const hasReplit = !!(process.env.AI_INTEGRATIONS_GEMINI_API_KEY && process.env.AI_INTEGRATIONS_GEMINI_BASE_URL);
  const key = getApiKey();
  res.json({
    configured: hasReplit || !!key,
    provider: hasReplit ? "Replit AI Integration" : (key ? "Manual API Key" : null),
    maskedKey: hasReplit ? "Replit-managed" : (key ? key.slice(0, 6) + "..." + key.slice(-4) : null),
  });
});

app.post("/api/ai-fashion-generate", async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({ error: "AI provider not configured. Please add your Google Gemini API key in Admin -> AI Settings." });
    }

    const { tool, imageBase64, options = {} } = req.body;

    let prompt = "";
    switch (tool) {
      case "clothes-changer":
        prompt = `You are a professional fashion virtual try-on AI. Your task: take the person in the provided photo and dress them EXACTLY in the clothing described below. CRITICAL RULES: 1) Keep the person's face, skin tone, hair, and body shape IDENTICAL. 2) ONLY change their clothing to EXACTLY match: "${options.clothingType || "a t-shirt"}". 3) If a reference clothing image is provided, replicate that EXACT garment — same color, pattern, fabric, cut, and style — on the person. 4) Maintain realistic lighting, shadows, and fabric draping. 5) Output a single photorealistic image.`;
        break;
      case "outfit-generator":
        prompt = options.clothingType
          ? `You are an expert fashion stylist AI. Your task: take the person in the provided photo and dress them in EXACTLY this outfit: "${options.clothingType}". CRITICAL RULES: 1) Keep the person's face, skin tone, hair, body shape, and pose IDENTICAL — do NOT alter their appearance. 2) Replace ONLY their clothing with the described outfit. 3) If a reference image is provided, replicate that EXACT outfit — same color, pattern, fabric, cut, and style details. 4) Maintain realistic lighting, shadows, and fabric draping consistent with the original photo. 5) Output a single photorealistic full-body image.`
          : `You are an expert fashion stylist AI. Take this photo and create a completely new, stylish outfit variation ${options.variation ? `(variation #${options.variation}, make it distinctly different from other variations)` : ""}. CRITICAL RULES: 1) Keep the person's face, skin tone, hair, and body shape IDENTICAL. 2) ONLY change their clothing to a creative, trendy new outfit. 3) Each variation must be a COMPLETELY DIFFERENT style (e.g., casual streetwear, formal elegant, sporty athletic, bohemian). 4) Maintain realistic lighting and fabric draping. 5) Output a single photorealistic full-body image.`;
        break;
      case "background-changer":
        prompt = `You are a professional photo compositing AI. Your task: take this photo and replace ONLY the background with: "${options.background || "a professional studio"}". CRITICAL RULES: 1) Keep the person EXACTLY the same — same pose, clothing, face, hair, expression, and body position. Do NOT alter the person in ANY way. 2) Seamlessly replace the background with a realistic "${options.background || "professional studio"}" environment. 3) Match the lighting and color temperature of the new background to the person for a natural composite. 4) Ensure proper shadows and ground contact between the person and the new background. 5) If a reference background image is provided, replicate that EXACT environment — same setting, mood, colors, and atmosphere. 6) Output a single photorealistic image.`;
        break;
      case "fashion-photoshoot":
        prompt = `You are an elite fashion photographer AI. Transform this photo into a stunning professional "${options.style || "editorial"}" fashion photoshoot image. CRITICAL RULES: 1) Keep the person's face and identity IDENTICAL — do NOT change their facial features. 2) Enhance the overall image to match a high-end "${options.style || "editorial"}" fashion magazine aesthetic. 3) Apply professional lighting: dramatic highlights, soft shadows, and cinematic depth. 4) Improve composition and framing for a magazine-worthy shot. 5) If a reference style image is provided, replicate that EXACT photographic style — same mood, lighting setup, color grading, and artistic direction. 6) The result should look like it was shot by a top fashion photographer for Vogue or Harper's Bazaar. 7) Output a single photorealistic fashion image.`;
        break;
      case "hairstyle-changer":
        prompt = `You are a professional hair styling AI specializing in photorealistic virtual hair transformations. Your task: take the person in the provided photo and change ONLY their hairstyle to EXACTLY match the description below. CRITICAL RULES: 1) Keep the person's face, skin tone, facial features, expression, body, and clothing COMPLETELY IDENTICAL — do NOT alter anything except the hair. 2) Change their hairstyle to EXACTLY match: "${options.hairstyle || "a modern textured crop"}". 3) The new hairstyle must look completely natural and realistic on the person — proper hair texture, volume, shine, and natural hair physics. 4) Match the lighting and shadows of the new hair to the original photo's lighting conditions. 5) Ensure the hairline looks natural and blends seamlessly with the forehead and temples. 6) If a reference hairstyle image is provided, replicate that EXACT hairstyle — same cut, length, texture, color, and styling. 7) Output a single photorealistic image.`;
        break;
      case "object-remover":
        prompt = `I am providing two images. The FIRST image is the original clean photo. The SECOND image is the same photo but with semi-transparent RED paint over the areas I want removed. Your task: take the FIRST (original) image and erase/remove everything that is painted red in the SECOND image. Fill those areas with natural background that blends seamlessly. Do NOT add any new objects, people, text, or elements. Do NOT change anything that is NOT painted red. Output a single clean image.`;
        break;
      default:
        return res.status(400).json({ error: "Unknown tool specified" });
    }

    const geminiParts = [];

    geminiParts.push({ text: prompt });

    if (tool === "object-remover") {
      if (imageBase64) {
        const match = imageBase64.match(/^data:([^;]+);base64,(.+)$/);
        if (match) geminiParts.push({ inlineData: { mimeType: match[1], data: match[2] } });
      }
      if (options.overlayBase64) {
        geminiParts.push({ text: "Above is the original. Below is the same image with RED paint marking areas to remove:" });
        const match = options.overlayBase64.match(/^data:([^;]+);base64,(.+)$/);
        if (match) geminiParts.push({ inlineData: { mimeType: match[1], data: match[2] } });
      }
    } else if (imageBase64) {
      const match = imageBase64.match(/^data:([^;]+);base64,(.+)$/);
      if (match) geminiParts.push({ inlineData: { mimeType: match[1], data: match[2] } });
    }

    if (options.referenceImage) {
      const refInstruction = tool === "clothes-changer"
        ? "REFERENCE CLOTHING IMAGE BELOW — This is the EXACT garment the person must wear. Replicate this clothing item precisely: same color, pattern, fabric texture, neckline, sleeves, and overall design. Do NOT deviate from this reference:"
        : tool === "background-changer"
        ? "REFERENCE BACKGROUND IMAGE BELOW — This is the EXACT environment/setting to use. Replicate this background precisely: same location type, lighting, colors, depth, and atmosphere. Place the person naturally in this environment:"
        : tool === "outfit-generator"
        ? "REFERENCE OUTFIT IMAGE BELOW — This is the EXACT outfit the person must wear. Replicate this outfit precisely: same garments, colors, patterns, fabrics, and styling. Do NOT deviate from this reference:"
        : tool === "fashion-photoshoot"
        ? "REFERENCE STYLE IMAGE BELOW — This is the EXACT photographic style to replicate. Match this lighting setup, color grading, mood, composition style, and artistic direction precisely:"
        : tool === "hairstyle-changer"
        ? "REFERENCE HAIRSTYLE IMAGE BELOW — This is the EXACT hairstyle to replicate on the person. Match this hair cut, length, texture, color, volume, and styling precisely. Do NOT change anything else about the person:"
        : "The following reference image shows the desired style/aesthetic. Use it as visual reference:";
      geminiParts.push({ text: refInstruction });
      const match = options.referenceImage.match(/^data:([^;]+);base64,(.+)$/);
      if (match) geminiParts.push({ inlineData: { mimeType: match[1], data: match[2] } });
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: [{ role: "user", parts: geminiParts }],
      config: {
        responseModalities: [Modality.TEXT, Modality.IMAGE],
      },
    });

    const candidate = response.candidates?.[0];
    const responseParts = candidate?.content?.parts || [];
    let generatedImages = [];
    let textContent = "";

    for (const part of responseParts) {
      if (part.inlineData?.data) {
        const mimeType = part.inlineData.mimeType || "image/png";
        generatedImages.push(`data:${mimeType};base64,${part.inlineData.data}`);
      }
      if (part.text) textContent += part.text;
    }

    res.json({
      images: generatedImages,
      text: textContent,
    });
  } catch (e) {
    console.error("ai-fashion-generate error:", e.message || e);
    if (e.message?.includes("429") || e.message?.includes("quota") || e.message?.includes("rate limit")) {
      return res.status(429).json({ error: "Rate limit exceeded. Please try again in a moment." });
    }
    res.status(500).json({ error: e.message || "Unknown error" });
  }
});

app.post("/api/apply-watermark", async (req, res) => {
  try {
    const { imageBase64 } = req.body;
    if (!imageBase64) return res.json({ image: imageBase64, watermarked: false });
    res.json({ image: imageBase64, watermarked: false });
  } catch (e) {
    console.error("apply-watermark error:", e);
    res.status(500).json({ error: e.message || "Unknown error" });
  }
});

app.post("/api/generate-style-image", async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({ error: "AI provider not configured. Please add your Google Gemini API key in Admin -> AI Settings." });
    }

    const { prompt, toolType } = req.body;
    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({ error: "A prompt is required." });
    }

    let fullPrompt;
    switch (toolType) {
      case "background-changer":
        fullPrompt = `Generate a high-quality photograph of a scene/environment for use as a photo background. The scene is: ${prompt}. Show ONLY the environment/background — no people, no mannequins. Professional wide-angle photography, suitable as a backdrop for portrait photography.`;
        break;
      case "fashion-photoshoot":
        fullPrompt = `Generate a mood board or aesthetic reference image representing this photoshoot style: ${prompt}. Show the lighting, color palette, and visual tone. Editorial fashion magazine atmosphere.`;
        break;
      case "image-generator":
        fullPrompt = `Generate a sample artwork in this artistic style: ${prompt}. Show the visual style, color palette, and aesthetic clearly. Visually striking and representative.`;
        break;
      case "outfit-generator":
        fullPrompt = `Generate a high-quality fashion flat lay or styled outfit image showing: ${prompt}. Display the complete outfit laid out neatly. Professional e-commerce style, clean background, well-lit. No person wearing the clothes.`;
        break;
      case "hairstyle-changer":
        fullPrompt = `Generate a high-quality portrait-style reference image showing ONLY a hairstyle: ${prompt}. Show the hairstyle clearly from a slightly angled front view. Focus on the hair — the cut, texture, color, and styling. Clean studio background, professional hair salon reference photo style.`;
        break;
      case "clothes-changer":
      default:
        fullPrompt = `Generate a high-quality product image of a clothing item on a clean white background. The clothing item is: ${prompt}. Show only the clothing item, no person wearing it. Professional e-commerce style product photography.`;
        break;
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: [{ role: "user", parts: [{ text: fullPrompt }] }],
      config: {
        responseModalities: [Modality.TEXT, Modality.IMAGE],
      },
    });

    const candidate = response.candidates?.[0];
    const responseParts = candidate?.content?.parts || [];
    let imageUrl = "";

    for (const part of responseParts) {
      if (part.inlineData?.data) {
        const mimeType = part.inlineData.mimeType || "image/png";
        imageUrl = `data:${mimeType};base64,${part.inlineData.data}`;
        break;
      }
    }

    if (!imageUrl) return res.status(400).json({ error: "No image was generated. Try a different prompt." });

    res.json({ image: imageUrl });
  } catch (e) {
    console.error("generate-style-image error:", e.message || e);
    if (e.message?.includes("429") || e.message?.includes("quota") || e.message?.includes("rate limit")) {
      return res.status(429).json({ error: "Rate limit exceeded. Please try again in a moment." });
    }
    res.status(500).json({ error: e.message || "Unknown error" });
  }
});

app.get("/api/health", (req, res) => {
  const ai = getGeminiClient();
  res.json({ status: "ok", aiConfigured: !!ai });
});

app.post("/api/upload", (req, res) => {
  const token = req.headers["x-admin-token"];
  if (!token || !adminTokens.has(token)) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  try {
    const { fileData, fileName } = req.body;
    if (!fileData || !fileName) return res.status(400).json({ error: "Missing fileData or fileName" });

    const allowedExts = ["png", "jpg", "jpeg", "webp", "gif"];
    const ext = (fileName.split(".").pop() || "png").toLowerCase();
    if (!allowedExts.includes(ext)) return res.status(400).json({ error: "Invalid file type" });

    const uploadsDir = path.join(__dirname, "public", "uploads");
    if (!existsSync(uploadsDir)) mkdirSync(uploadsDir, { recursive: true });

    const safeName = `upload-${Date.now()}.${ext}`;
    const base64Data = fileData.replace(/^data:[^;]+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");
    if (buffer.length > 10 * 1024 * 1024) return res.status(400).json({ error: "File too large (max 10MB)" });
    writeFileSync(path.join(uploadsDir, safeName), buffer);

    res.json({ url: `/uploads/${safeName}` });
  } catch (e) {
    res.status(500).json({ error: e.message || "Upload failed" });
  }
});

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

async function initDB() {
  try {
    await pool.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS clothing_styles (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
        name TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Casual',
        image_url TEXT,
        prompt TEXT,
        is_active BOOLEAN NOT NULL DEFAULT true,
        tool_type TEXT NOT NULL DEFAULT 'clothes-changer',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    console.log("Database: clothing_styles table ready");
  } catch (e) {
    console.error("Database init error:", e.message);
  }
}

function requireAdmin(req, res, next) {
  const token = req.headers["x-admin-token"];
  if (token && adminTokens.has(token)) return next();
  return res.status(401).json({ error: "Unauthorized" });
}

app.get("/api/admin/styles", requireAdmin, async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM clothing_styles ORDER BY created_at ASC");
    res.json({ styles: rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/styles", async (req, res) => {
  try {
    const toolType = req.query.tool_type;
    let query = "SELECT id, name, category, image_url, prompt FROM clothing_styles WHERE is_active = true";
    const params = [];
    if (toolType) {
      params.push(toolType);
      query += ` AND tool_type = $${params.length}`;
    }
    query += " ORDER BY created_at ASC";
    const { rows } = await pool.query(query, params);
    res.json({ styles: rows });
  } catch (e) {
    res.json({ styles: [] });
  }
});

app.post("/api/admin/styles", requireAdmin, async (req, res) => {
  try {
    const { name, category, image_url, prompt, is_active, tool_type } = req.body;
    if (!name || !name.trim()) return res.status(400).json({ error: "Name is required" });
    const { rows } = await pool.query(
      `INSERT INTO clothing_styles (name, category, image_url, prompt, is_active, tool_type)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [name.trim(), category || "Casual", image_url || null, prompt || null, is_active ?? true, tool_type || "clothes-changer"]
    );
    res.json({ style: rows[0] });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put("/api/admin/styles/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, image_url, prompt, is_active, tool_type } = req.body;
    const { rows } = await pool.query(
      `UPDATE clothing_styles SET name=$1, category=$2, image_url=$3, prompt=$4, is_active=$5, tool_type=$6, updated_at=NOW()
       WHERE id=$7 RETURNING *`,
      [name, category, image_url || null, prompt || null, is_active ?? true, tool_type || "clothes-changer", id]
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json({ style: rows[0] });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete("/api/admin/styles/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM clothing_styles WHERE id=$1", [id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.use("/uploads", express.static(path.join(__dirname, "public", "uploads")));

const distPath = path.join(__dirname, "dist");
const isProduction = existsSync(distPath);

if (isProduction) {
  app.use(express.static(distPath));
  app.get("{*path}", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

const PORT = isProduction ? (process.env.PORT || 5000) : (process.env.API_PORT || 5001);

initDB().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    const hasReplit = !!(process.env.AI_INTEGRATIONS_GEMINI_API_KEY && process.env.AI_INTEGRATIONS_GEMINI_BASE_URL);
    const key = getApiKey();
    console.log(`Server running on port ${PORT}${isProduction ? " (production)" : " (API only)"}`);
    if (hasReplit) {
      console.log("AI Provider: Replit AI Integration (no API key needed)");
    } else if (key) {
      console.log("AI Provider: Manual API key");
    } else {
      console.log("AI Provider: NOT configured — add via Admin -> AI Settings");
    }
  });
});
