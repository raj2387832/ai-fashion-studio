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

app.post("/api/save-api-key", requireAdmin, (req, res) => {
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
        prompt = `You are a professional photo inpainting AI. I am providing two images of the SAME photo. IMAGE 1 (first) is the original, untouched photo. IMAGE 2 (second) is the same photo with semi-transparent RED/pink painted brush strokes over the areas I want removed. Your task: 1) Look at IMAGE 2 to identify which areas have red paint. 2) In IMAGE 1, remove/erase ONLY those painted areas. 3) Fill the removed areas with natural background content that seamlessly blends with the surrounding pixels (use context-aware fill — match textures, colors, lighting, perspective). 4) Do NOT alter any area that is NOT marked with red paint. 5) Do NOT add any new objects, people, text, watermarks, or elements. 6) The result must look like a natural, unedited photograph. Output a single photorealistic image.`;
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
        geminiParts.push({ text: "IMAGE 2: The same photo with RED/pink brush strokes painted over the areas to remove:" });
        const match = options.overlayBase64.match(/^data:([^;]+);base64,(.+)$/);
        if (match) geminiParts.push({ inlineData: { mimeType: match[1], data: match[2] } });
      }
      if (options.maskBase64) {
        geminiParts.push({ text: "MASK IMAGE: Black background with WHITE areas marking exactly what to remove (white = remove, black = keep):" });
        const maskMatch = options.maskBase64.match(/^data:([^;]+);base64,(.+)$/);
        if (maskMatch) geminiParts.push({ inlineData: { mimeType: maskMatch[1], data: maskMatch[2] } });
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

    await pool.query(`
      CREATE TABLE IF NOT EXISTS generations (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
        tool_name TEXT NOT NULL,
        output_url TEXT,
        status TEXT NOT NULL DEFAULT 'completed',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    console.log("Database: generations table ready");

    await pool.query(`
      CREATE TABLE IF NOT EXISTS promo_codes (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
        code TEXT NOT NULL UNIQUE,
        type TEXT NOT NULL DEFAULT 'credits',
        credits_amount INT DEFAULT 0,
        discount_percent INT DEFAULT 0,
        max_uses INT,
        current_uses INT NOT NULL DEFAULT 0,
        is_active BOOLEAN NOT NULL DEFAULT true,
        expires_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    console.log("Database: promo_codes table ready");

    await pool.query(`
      CREATE TABLE IF NOT EXISTS managed_users (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
        email TEXT,
        full_name TEXT NOT NULL DEFAULT 'No name',
        role TEXT NOT NULL DEFAULT 'user',
        banned BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    console.log("Database: managed_users table ready");

    await pool.query(`
      CREATE TABLE IF NOT EXISTS admin_settings (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
        setting_key TEXT NOT NULL UNIQUE,
        setting_value TEXT NOT NULL DEFAULT '',
        is_enabled BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    console.log("Database: admin_settings table ready");

    await pool.query(`
      CREATE TABLE IF NOT EXISTS plans (
        id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
        name TEXT NOT NULL,
        price NUMERIC NOT NULL DEFAULT 0,
        generation_limit INT NOT NULL DEFAULT 5,
        is_active BOOLEAN NOT NULL DEFAULT true,
        features JSONB DEFAULT '[]'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    console.log("Database: plans table ready");

    await seedDefaults();
  } catch (e) {
    console.error("Database init error:", e.message);
  }
}

async function seedDefaults() {
  try {
    const { rows } = await pool.query("SELECT COUNT(*) as cnt FROM clothing_styles");
    if (parseInt(rows[0].cnt) > 0) return;
    console.log("Seeding default styles into database...");

    const defaultClothing = [
      { id: "default-tshirt", name: "T-Shirt", category: "Casual", image_url: "/style-images/tshirt.png", prompt: "A plain white cotton crew-neck t-shirt, relaxed fit, casual everyday wear", tool_type: "clothes-changer" },
      { id: "default-hoodie", name: "Hoodie", category: "Casual", image_url: "/style-images/hoodie.png", prompt: "A comfortable oversized pullover hoodie in heather gray with a front kangaroo pocket", tool_type: "clothes-changer" },
      { id: "default-bomber", name: "Bomber Jacket", category: "Streetwear", image_url: "/style-images/bomber.png", prompt: "A classic black satin bomber jacket with ribbed cuffs and collar, zip front", tool_type: "clothes-changer" },
      { id: "default-leather-jacket", name: "Leather Jacket", category: "Streetwear", image_url: "/style-images/leather-jacket.png", prompt: "A fitted black leather biker jacket with silver zipper details and snap collar", tool_type: "clothes-changer" },
      { id: "default-denim-jacket", name: "Denim Jacket", category: "Casual", image_url: "/style-images/denim-jacket.png", prompt: "A classic medium-wash blue denim trucker jacket with brass button closure", tool_type: "clothes-changer" },
      { id: "default-suit", name: "Business Suit", category: "Formal", image_url: "/style-images/suit.png", prompt: "A tailored navy blue two-piece business suit with white dress shirt and silk tie", tool_type: "clothes-changer" },
      { id: "default-tuxedo", name: "Tuxedo", category: "Formal", image_url: "/style-images/tuxedo.png", prompt: "A classic black tuxedo with satin lapels, white dress shirt, and black bow tie", tool_type: "clothes-changer" },
      { id: "default-blazer", name: "Blazer & Chinos", category: "Formal", image_url: "/style-images/blazer.png", prompt: "A smart casual navy blazer paired with tan chinos and a light blue button-down shirt", tool_type: "clothes-changer" },
      { id: "default-dress", name: "Evening Dress", category: "Formal", image_url: "/style-images/evening-dress.png", prompt: "An elegant floor-length black evening gown with a fitted silhouette and subtle shimmer", tool_type: "clothes-changer" },
      { id: "default-cocktail", name: "Cocktail Dress", category: "Formal", image_url: "/style-images/cocktail-dress.png", prompt: "A knee-length red cocktail dress with a sweetheart neckline and A-line skirt", tool_type: "clothes-changer" },
      { id: "default-saree", name: "Saree", category: "Traditional", image_url: "/style-images/saree.png", prompt: "A beautiful silk saree in deep maroon with intricate gold zari border and matching blouse", tool_type: "clothes-changer" },
      { id: "default-kimono", name: "Kimono", category: "Traditional", image_url: "/style-images/kimono.png", prompt: "A traditional Japanese kimono in dark blue with cherry blossom floral pattern and obi sash", tool_type: "clothes-changer" },
      { id: "default-hanbok", name: "Hanbok", category: "Traditional", image_url: "/style-images/hanbok.png", prompt: "A traditional Korean hanbok with a vibrant pink jeogori top and long flowing navy chima skirt", tool_type: "clothes-changer" },
      { id: "default-kurta", name: "Kurta Pajama", category: "Traditional", image_url: "/style-images/kurta.png", prompt: "A white cotton kurta pajama set with subtle embroidery on the neckline, traditional Indian menswear", tool_type: "clothes-changer" },
      { id: "default-sportswear", name: "Athletic Wear", category: "Athletic", image_url: "/style-images/athletic.png", prompt: "A sleek black athletic outfit: compression shirt, jogger pants, and running shoes", tool_type: "clothes-changer" },
      { id: "default-gym", name: "Gym Tank & Shorts", category: "Athletic", image_url: "/style-images/gym.png", prompt: "A fitted gym tank top and basketball shorts in black, sporty athletic look", tool_type: "clothes-changer" },
      { id: "default-yoga", name: "Yoga Outfit", category: "Athletic", image_url: "/style-images/yoga.png", prompt: "A pastel purple yoga outfit: seamless sports bra and high-waisted leggings, athleisure style", tool_type: "clothes-changer" },
      { id: "default-streetwear", name: "Streetwear Set", category: "Streetwear", image_url: "/style-images/streetwear.png", prompt: "Urban streetwear outfit: oversized graphic tee, baggy cargo pants, chunky sneakers, and a snapback cap", tool_type: "clothes-changer" },
      { id: "default-techwear", name: "Techwear", category: "Streetwear", image_url: "/style-images/techwear.png", prompt: "Futuristic techwear outfit: black tactical vest, waterproof cargo pants with straps, and combat boots", tool_type: "clothes-changer" },
      { id: "default-vintage", name: "Vintage 70s", category: "Casual", image_url: "/style-images/vintage-70s.png", prompt: "A retro 1970s outfit: flared bell-bottom jeans, a patterned collared shirt with wide lapels", tool_type: "clothes-changer" },
      { id: "default-grunge", name: "90s Grunge", category: "Casual", image_url: "/style-images/grunge.png", prompt: "A 90s grunge look: oversized flannel shirt, ripped jeans, band tee, and combat boots", tool_type: "clothes-changer" },
      { id: "default-preppy", name: "Preppy", category: "Casual", image_url: "/style-images/preppy.png", prompt: "A preppy outfit: argyle sweater vest over a collared white shirt, khaki pants, loafers", tool_type: "clothes-changer" },
      { id: "default-punk", name: "Punk Rock", category: "Streetwear", image_url: "/style-images/punk.png", prompt: "A punk rock outfit: studded leather vest, torn black jeans, band patches, chains, and Doc Martens boots", tool_type: "clothes-changer" },
      { id: "default-aot-scout", name: "AOT Scout Regiment", category: "Anime", image_url: "/style-images/aot-scout.png", prompt: "Attack on Titan Survey Corps / Scout Regiment uniform", tool_type: "clothes-changer" },
      { id: "default-aot-military", name: "AOT Military Police", category: "Anime", image_url: "/style-images/aot-military.png", prompt: "Attack on Titan Military Police Brigade uniform", tool_type: "clothes-changer" },
      { id: "default-deathnote-light", name: "Light Yagami", category: "Anime", image_url: "/style-images/light-yagami.png", prompt: "Light Yagami (Death Note) outfit: a neat beige/tan blazer over a red-brown turtleneck sweater", tool_type: "clothes-changer" },
      { id: "default-deathnote-l", name: "L Lawliet", category: "Anime", image_url: "/style-images/l-lawliet.png", prompt: "L Lawliet (Death Note) signature outfit: oversized plain white long-sleeve shirt, baggy blue jeans", tool_type: "clothes-changer" },
      { id: "default-naruto", name: "Naruto Uzumaki", category: "Anime", image_url: "/style-images/naruto.png", prompt: "Naruto Uzumaki Shippuden outfit: orange and black tracksuit jacket", tool_type: "clothes-changer" },
      { id: "default-sasuke", name: "Sasuke Uchiha", category: "Anime", image_url: "/style-images/sasuke.png", prompt: "Sasuke Uchiha Shippuden outfit: white open-front shirt/kimono top with purple rope belt", tool_type: "clothes-changer" },
      { id: "default-goku", name: "Goku (Dragon Ball)", category: "Anime", image_url: "/style-images/goku.png", prompt: "Son Goku Dragon Ball Z outfit: orange martial arts gi with blue undershirt", tool_type: "clothes-changer" },
      { id: "default-demonslayer", name: "Tanjiro Kamado", category: "Anime", image_url: "/style-images/tanjiro.png", prompt: "Tanjiro Kamado (Demon Slayer) outfit: green-and-black checkered haori jacket", tool_type: "clothes-changer" },
      { id: "default-jjk-gojo", name: "Gojo Satoru", category: "Anime", image_url: "/style-images/gojo.png", prompt: "Gojo Satoru (Jujutsu Kaisen) outfit: navy blue uniform jacket with high collar", tool_type: "clothes-changer" },
      { id: "default-onepiece-luffy", name: "Luffy (One Piece)", category: "Anime", image_url: "/style-images/luffy.png", prompt: "Monkey D. Luffy (One Piece) outfit: red open vest, blue denim shorts, straw hat", tool_type: "clothes-changer" },
      { id: "default-mha-deku", name: "Deku (My Hero)", category: "Anime", image_url: "/style-images/deku.png", prompt: "Izuku Midoriya (My Hero Academia) hero costume: dark green full-body jumpsuit", tool_type: "clothes-changer" },
      { id: "default-spy-loid", name: "Loid Forger", category: "Anime", image_url: "/style-images/loid-forger.png", prompt: "Loid Forger (Spy x Family) outfit: light gray three-piece suit with green necktie", tool_type: "clothes-changer" },
      { id: "default-chainsaw", name: "Denji (Chainsaw Man)", category: "Anime", image_url: "/style-images/denji.png", prompt: "Denji (Chainsaw Man) outfit: white dress shirt, black necktie, dark pants", tool_type: "clothes-changer" },
      { id: "default-toga", name: "Roman Toga", category: "Traditional", image_url: "/style-images/toga.png", prompt: "A classic white Roman toga draped elegantly with gold trim and a laurel wreath crown", tool_type: "clothes-changer" },
      { id: "default-cyberpunk", name: "Cyberpunk", category: "Streetwear", image_url: "/style-images/cyberpunk.png", prompt: "A futuristic cyberpunk outfit: neon-accented black jacket with LED strips", tool_type: "clothes-changer" },
      { id: "default-medieval", name: "Medieval Knight", category: "Traditional", image_url: "/style-images/medieval.png", prompt: "A medieval knight outfit: polished silver plate armor with chainmail underlay, red cape", tool_type: "clothes-changer" },
      { id: "default-pirate", name: "Pirate Captain", category: "Traditional", image_url: "/style-images/pirate.png", prompt: "A classic pirate captain outfit: long red frock coat with gold trim, white ruffled shirt", tool_type: "clothes-changer" },
    ];

    const defaultHairstyles = [
      { id: "hair-buzz-cut", name: "Buzz Cut", category: "Classic", image_url: "/style-images/hair/buzz-cut.png", prompt: "A very short, clean buzz cut hairstyle", tool_type: "hairstyle-changer" },
      { id: "hair-crew-cut", name: "Crew Cut", category: "Classic", image_url: "/style-images/hair/crew-cut.png", prompt: "A classic crew cut hairstyle with slightly longer hair on top", tool_type: "hairstyle-changer" },
      { id: "hair-pompadour", name: "Pompadour", category: "Classic", image_url: "/style-images/hair/pompadour.png", prompt: "A classic pompadour hairstyle with volume swept upward", tool_type: "hairstyle-changer" },
      { id: "hair-slick-back", name: "Slicked Back", category: "Classic", image_url: "/style-images/hair/slick-back.png", prompt: "A sleek slicked-back hairstyle combed straight back", tool_type: "hairstyle-changer" },
      { id: "hair-side-part", name: "Side Part", category: "Classic", image_url: "/style-images/hair/side-part.png", prompt: "A clean side-parted hairstyle with a defined part line", tool_type: "hairstyle-changer" },
      { id: "hair-quiff", name: "Quiff", category: "Modern", image_url: "/style-images/hair/quiff.png", prompt: "A modern quiff hairstyle with voluminous hair swept upward", tool_type: "hairstyle-changer" },
      { id: "hair-undercut", name: "Undercut", category: "Modern", image_url: "/style-images/hair/undercut.png", prompt: "A sharp undercut hairstyle with long hair on top and buzzed sides", tool_type: "hairstyle-changer" },
      { id: "hair-fade", name: "High Fade", category: "Modern", image_url: "/style-images/hair/fade.png", prompt: "A high skin fade hairstyle with gradual taper", tool_type: "hairstyle-changer" },
      { id: "hair-textured-crop", name: "Textured Crop", category: "Modern", image_url: "/style-images/hair/textured-crop.png", prompt: "A textured French crop with choppy layered fringe", tool_type: "hairstyle-changer" },
      { id: "hair-man-bun", name: "Man Bun", category: "Modern", image_url: "/style-images/hair/man-bun.png", prompt: "A man bun hairstyle with long hair gathered in a neat bun", tool_type: "hairstyle-changer" },
      { id: "hair-curtain-bangs", name: "Curtain Bangs", category: "Trendy", image_url: "/style-images/hair/curtain-bangs.png", prompt: "Curtain bangs parted in the middle framing the face", tool_type: "hairstyle-changer" },
      { id: "hair-wolf-cut", name: "Wolf Cut", category: "Trendy", image_url: "/style-images/hair/wolf-cut.png", prompt: "A trendy wolf cut with heavy layers and shaggy shape", tool_type: "hairstyle-changer" },
      { id: "hair-shag", name: "Shag Cut", category: "Trendy", image_url: "/style-images/hair/shag.png", prompt: "A modern shag haircut with lots of layers and choppy bangs", tool_type: "hairstyle-changer" },
      { id: "hair-pixie", name: "Pixie Cut", category: "Trendy", image_url: "/style-images/hair/pixie.png", prompt: "A chic pixie cut, very short on sides with textured top", tool_type: "hairstyle-changer" },
      { id: "hair-bob", name: "Bob Cut", category: "Trendy", image_url: "/style-images/hair/bob.png", prompt: "A classic bob haircut at chin length, straight and sleek", tool_type: "hairstyle-changer" },
      { id: "hair-braids", name: "Box Braids", category: "Trendy", image_url: "/style-images/hair/braids.png", prompt: "Long box braids with neat uniform square-sectioned braids", tool_type: "hairstyle-changer" },
      { id: "hair-cornrows", name: "Cornrows", category: "Trendy", image_url: "/style-images/hair/cornrows.png", prompt: "Tight cornrow braids close to the scalp in straight parallel lines", tool_type: "hairstyle-changer" },
      { id: "hair-mohawk", name: "Mohawk", category: "Modern", image_url: "/style-images/hair/mohawk.png", prompt: "A bold mohawk with a tall strip of spiked hair, shaved sides", tool_type: "hairstyle-changer" },
      { id: "hair-afro", name: "Afro", category: "Classic", image_url: "/style-images/hair/afro.png", prompt: "A full rounded natural afro with voluminous curly texture", tool_type: "hairstyle-changer" },
      { id: "hair-long-waves", name: "Long Wavy", category: "Classic", image_url: "/style-images/hair/long-waves.png", prompt: "Long wavy hair flowing past the shoulders with natural loose waves", tool_type: "hairstyle-changer" },
      { id: "hair-eren", name: "Eren Yeager", category: "Anime", image_url: "/style-images/hair/eren.png", prompt: "Eren Yeager (Attack on Titan S4) long dark hair in loose man bun", tool_type: "hairstyle-changer" },
      { id: "hair-mikasa", name: "Mikasa Ackerman", category: "Anime", image_url: "/style-images/hair/mikasa.png", prompt: "Mikasa Ackerman short black bob cut, chin-length, sleek", tool_type: "hairstyle-changer" },
      { id: "hair-levi", name: "Levi Ackerman", category: "Anime", image_url: "/style-images/hair/levi.png", prompt: "Levi Ackerman black undercut with straight short hair falling forward", tool_type: "hairstyle-changer" },
      { id: "hair-light", name: "Light Yagami", category: "Anime", image_url: "/style-images/hair/light-yagami.png", prompt: "Light Yagami medium auburn hair with side-swept bangs", tool_type: "hairstyle-changer" },
      { id: "hair-l", name: "L Lawliet", category: "Anime", image_url: "/style-images/hair/l-lawliet.png", prompt: "L Lawliet messy unkempt black hair sticking out in all directions", tool_type: "hairstyle-changer" },
      { id: "hair-misa", name: "Misa Amane", category: "Anime", image_url: "/style-images/hair/misa.png", prompt: "Misa Amane long blonde hair in twin pigtails with bangs", tool_type: "hairstyle-changer" },
      { id: "hair-naruto", name: "Naruto Uzumaki", category: "Anime", image_url: "/style-images/hair/naruto.png", prompt: "Naruto spiky bright blonde hair sticking up wildly", tool_type: "hairstyle-changer" },
      { id: "hair-sasuke", name: "Sasuke Uchiha", category: "Anime", image_url: "/style-images/hair/sasuke.png", prompt: "Sasuke dark spiky hair with long bangs and duck-tail spike at back", tool_type: "hairstyle-changer" },
      { id: "hair-kakashi", name: "Kakashi Hatake", category: "Anime", image_url: "/style-images/hair/kakashi.png", prompt: "Kakashi gravity-defying silver spiky hair swept to one side", tool_type: "hairstyle-changer" },
      { id: "hair-goku", name: "Goku (Super Saiyan)", category: "Anime", image_url: "/style-images/hair/goku-ssj.png", prompt: "Goku Super Saiyan dramatic spiky golden-blonde hair standing up", tool_type: "hairstyle-changer" },
      { id: "hair-vegeta", name: "Vegeta", category: "Anime", image_url: "/style-images/hair/vegeta.png", prompt: "Vegeta jet-black flame-shaped hair standing straight up", tool_type: "hairstyle-changer" },
      { id: "hair-tanjiro", name: "Tanjiro Kamado", category: "Anime", image_url: "/style-images/hair/tanjiro.png", prompt: "Tanjiro short burgundy-red hair with black tips, messy", tool_type: "hairstyle-changer" },
      { id: "hair-zenitsu", name: "Zenitsu Agatsuma", category: "Anime", image_url: "/style-images/hair/zenitsu.png", prompt: "Zenitsu bright golden-yellow hair with orange tips, messy wavy", tool_type: "hairstyle-changer" },
      { id: "hair-gojo", name: "Gojo Satoru", category: "Anime", image_url: "/style-images/hair/gojo.png", prompt: "Gojo white/silver spiky hair swept upward, fluffy volume", tool_type: "hairstyle-changer" },
      { id: "hair-yuji", name: "Yuji Itadori", category: "Anime", image_url: "/style-images/hair/yuji.png", prompt: "Yuji short spiky pink-brown undercut hair", tool_type: "hairstyle-changer" },
      { id: "hair-luffy", name: "Monkey D. Luffy", category: "Anime", image_url: "/style-images/hair/luffy.png", prompt: "Luffy short messy jet-black hair sticking out wildly", tool_type: "hairstyle-changer" },
      { id: "hair-zoro", name: "Roronoa Zoro", category: "Anime", image_url: "/style-images/hair/zoro.png", prompt: "Zoro very short cropped green/moss-colored buzz-cut hair", tool_type: "hairstyle-changer" },
      { id: "hair-deku", name: "Deku (Izuku)", category: "Anime", image_url: "/style-images/hair/deku.png", prompt: "Deku messy dark green curly fluffy hair", tool_type: "hairstyle-changer" },
      { id: "hair-todoroki", name: "Shoto Todoroki", category: "Anime", image_url: "/style-images/hair/todoroki.png", prompt: "Todoroki split-colored hair: left white, right crimson red", tool_type: "hairstyle-changer" },
    ];

    const allDefaults = [...defaultClothing, ...defaultHairstyles];
    for (const s of allDefaults) {
      await pool.query(
        `INSERT INTO clothing_styles (id, name, category, image_url, prompt, is_active, tool_type) VALUES ($1, $2, $3, $4, $5, true, $6) ON CONFLICT (id) DO NOTHING`,
        [s.id, s.name, s.category, s.image_url, s.prompt, s.tool_type]
      );
    }
    console.log(`Seeded ${allDefaults.length} default styles`);
  } catch (e) {
    console.error("Seed error:", e.message);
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

app.post("/api/generations", async (req, res) => {
  try {
    const { tool_name, output_url, status } = req.body;
    if (!tool_name) return res.status(400).json({ error: "tool_name is required" });
    await pool.query(
      `INSERT INTO generations (tool_name, output_url, status) VALUES ($1, $2, $3)`,
      [tool_name, output_url || null, status || "completed"]
    );
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/admin/promo-codes", requireAdmin, async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM promo_codes ORDER BY created_at DESC");
    res.json({ codes: rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/admin/promo-codes", requireAdmin, async (req, res) => {
  try {
    const { code, type, credits_amount, discount_percent, max_uses, expires_at } = req.body;
    if (!code || !code.trim()) return res.status(400).json({ error: "Code is required" });
    const { rows } = await pool.query(
      `INSERT INTO promo_codes (code, type, credits_amount, discount_percent, max_uses, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [code.trim().toUpperCase(), type || "credits", credits_amount || 0, discount_percent || 0, max_uses || null, expires_at || null]
    );
    res.json({ code: rows[0] });
  } catch (e) {
    if (e.message?.includes("duplicate")) return res.status(409).json({ error: "Code already exists" });
    res.status(500).json({ error: e.message });
  }
});

app.put("/api/admin/promo-codes/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;
    const { rows } = await pool.query(
      "UPDATE promo_codes SET is_active=$1, updated_at=NOW() WHERE id=$2 RETURNING *",
      [is_active, id]
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json({ code: rows[0] });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete("/api/admin/promo-codes/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM promo_codes WHERE id=$1", [id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/admin/users", requireAdmin, async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM managed_users ORDER BY created_at ASC");
    res.json({ users: rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/admin/users", requireAdmin, async (req, res) => {
  try {
    const { email, full_name, role } = req.body;
    const { rows } = await pool.query(
      "INSERT INTO managed_users (email, full_name, role) VALUES ($1, $2, $3) RETURNING *",
      [email || null, full_name || "No name", role || "user"]
    );
    res.json({ user: rows[0] });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put("/api/admin/users/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { role, banned } = req.body;
    const fields = [];
    const values = [];
    let idx = 1;
    if (role !== undefined) { fields.push(`role=$${idx++}`); values.push(role); }
    if (banned !== undefined) { fields.push(`banned=$${idx++}`); values.push(banned); }
    if (fields.length === 0) return res.status(400).json({ error: "No fields to update" });
    values.push(id);
    const { rows } = await pool.query(
      `UPDATE managed_users SET ${fields.join(", ")} WHERE id=$${idx} RETURNING *`,
      values
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json({ user: rows[0] });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete("/api/admin/users/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM managed_users WHERE id=$1", [id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/admin/settings", requireAdmin, async (req, res) => {
  try {
    const keys = req.query.keys ? String(req.query.keys).split(",") : null;
    let query = "SELECT * FROM admin_settings";
    let params = [];
    if (keys && keys.length > 0) {
      const placeholders = keys.map((_, i) => `$${i + 1}`).join(",");
      query += ` WHERE setting_key IN (${placeholders})`;
      params = keys;
    }
    const { rows } = await pool.query(query, params);
    res.json({ settings: rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/admin/settings", requireAdmin, async (req, res) => {
  try {
    const { settings } = req.body;
    if (!Array.isArray(settings)) return res.status(400).json({ error: "settings array required" });
    for (const s of settings) {
      await pool.query(
        `INSERT INTO admin_settings (setting_key, setting_value, is_enabled, updated_at)
         VALUES ($1, $2, $3, NOW())
         ON CONFLICT (setting_key) DO UPDATE SET setting_value=$2, is_enabled=$3, updated_at=NOW()`,
        [s.setting_key, s.setting_value || "", s.is_enabled !== undefined ? s.is_enabled : false]
      );
    }
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/admin/plans", requireAdmin, async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM plans ORDER BY price ASC");
    res.json({ plans: rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/admin/plans", requireAdmin, async (req, res) => {
  try {
    const { name, price, generation_limit, features } = req.body;
    if (!name) return res.status(400).json({ error: "Name required" });
    const { rows } = await pool.query(
      "INSERT INTO plans (name, price, generation_limit, features) VALUES ($1, $2, $3, $4) RETURNING *",
      [name, price || 0, generation_limit || 5, JSON.stringify(features || [])]
    );
    res.json({ plan: rows[0] });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put("/api/admin/plans/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, generation_limit, is_active, features } = req.body;
    const fields = [];
    const values = [];
    let idx = 1;
    if (name !== undefined) { fields.push(`name=$${idx++}`); values.push(name); }
    if (price !== undefined) { fields.push(`price=$${idx++}`); values.push(price); }
    if (generation_limit !== undefined) { fields.push(`generation_limit=$${idx++}`); values.push(generation_limit); }
    if (is_active !== undefined) { fields.push(`is_active=$${idx++}`); values.push(is_active); }
    if (features !== undefined) { fields.push(`features=$${idx++}`); values.push(JSON.stringify(features)); }
    if (fields.length === 0) return res.status(400).json({ error: "No fields" });
    fields.push(`updated_at=NOW()`);
    values.push(id);
    const { rows } = await pool.query(
      `UPDATE plans SET ${fields.join(", ")} WHERE id=$${idx} RETURNING *`,
      values
    );
    if (rows.length === 0) return res.status(404).json({ error: "Not found" });
    res.json({ plan: rows[0] });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete("/api/admin/plans/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM plans WHERE id=$1", [id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/admin/analytics", requireAdmin, async (req, res) => {
  try {
    const [totalResult, toolResult, dailyResult, recentResult] = await Promise.all([
      pool.query("SELECT COUNT(*) as cnt FROM generations"),
      pool.query("SELECT tool_name, COUNT(*)::int as count FROM generations GROUP BY tool_name ORDER BY count DESC"),
      pool.query(`
        SELECT d::date as date, COALESCE(g.cnt, 0)::int as count
        FROM generate_series(CURRENT_DATE - INTERVAL '13 days', CURRENT_DATE, '1 day') d
        LEFT JOIN (
          SELECT created_at::date as day, COUNT(*)::int as cnt
          FROM generations
          WHERE created_at >= CURRENT_DATE - INTERVAL '13 days'
          GROUP BY created_at::date
        ) g ON d::date = g.day
        ORDER BY d
      `),
      pool.query("SELECT id, tool_name, status, created_at FROM generations ORDER BY created_at DESC LIMIT 50"),
    ]);
    res.json({
      totalGenerations: parseInt(totalResult.rows[0].cnt) || 0,
      toolStats: toolResult.rows,
      dailyCounts: dailyResult.rows.map(r => ({ date: r.date, count: r.count })),
      recentGens: recentResult.rows,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete("/api/admin/generations/:id", requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM generations WHERE id=$1", [id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post("/api/admin/generations/bulk-delete", requireAdmin, async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) return res.status(400).json({ error: "ids array is required" });
    await pool.query("DELETE FROM generations WHERE id = ANY($1::text[])", [ids]);
    res.json({ success: true, deleted: ids.length });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/admin/stats", requireAdmin, async (req, res) => {
  try {
    const [genResult, todayResult, recentResult] = await Promise.all([
      pool.query("SELECT COUNT(*) as cnt FROM generations"),
      pool.query("SELECT COUNT(*) as cnt FROM generations WHERE created_at >= CURRENT_DATE"),
      pool.query("SELECT id, tool_name, status, created_at FROM generations ORDER BY created_at DESC LIMIT 10"),
    ]);
    res.json({
      userCount: 0,
      genCount: parseInt(genResult.rows[0].cnt) || 0,
      activeSubs: 0,
      promoCount: 0,
      todayGens: parseInt(todayResult.rows[0].cnt) || 0,
      recentGens: recentResult.rows,
    });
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
