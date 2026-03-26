import express from "express";
import cors from "cors";
import crypto from "crypto";
import { readFileSync, writeFileSync, existsSync } from "fs";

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
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
  try {
    if (existsSync(KEY_FILE)) {
      const data = JSON.parse(readFileSync(KEY_FILE, "utf8"));
      if (data.key) return data.key;
    }
  } catch {}
  return null;
}

function saveApiKey(key) {
  writeFileSync(KEY_FILE, JSON.stringify({ key }), "utf8");
}

async function fetchWithRetry(url, options, maxRetries = 3) {
  let lastResponse = null;
  let lastErrorBody = "";

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    lastResponse = await fetch(url, options);
    if (lastResponse.status !== 429) return { response: lastResponse };

    lastErrorBody = await lastResponse.text();
    if (lastErrorBody.includes('"limit": 0') || lastErrorBody.includes("limit: 0")) {
      return { response: lastResponse, errorBody: lastErrorBody };
    }

    if (attempt < maxRetries - 1) {
      const retryAfter = lastResponse.headers.get("Retry-After");
      let waitMs = Math.pow(2, attempt) * 2000 + Math.random() * 1000;
      if (retryAfter) {
        const parsed = parseInt(retryAfter, 10);
        if (!isNaN(parsed) && parsed > 0) waitMs = parsed * 1000;
      }
      console.log(`Rate limited, retrying in ${Math.round(waitMs)}ms (attempt ${attempt + 1}/${maxRetries})`);
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }

  return { response: lastResponse, errorBody: lastErrorBody };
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
  const key = getApiKey();
  res.json({
    configured: !!key,
    maskedKey: key ? key.slice(0, 6) + "..." + key.slice(-4) : null,
  });
});

app.post("/api/ai-fashion-generate", async (req, res) => {
  try {
    const apiKey = getApiKey();
    if (!apiKey) {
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
      case "object-remover":
        prompt = `I am providing two images. The FIRST image is the original clean photo. The SECOND image is the same photo but with semi-transparent RED paint over the areas I want removed. Your task: take the FIRST (original) image and erase/remove everything that is painted red in the SECOND image. Fill those areas with natural background that blends seamlessly. Do NOT add any new objects, people, text, or elements. Do NOT change anything that is NOT painted red. Output a single clean image.`;
        break;
      default:
        return res.status(400).json({ error: "Unknown tool specified" });
    }

    const contentParts = [{ type: "text", text: prompt }];

    if (tool === "object-remover") {
      if (imageBase64) contentParts.push({ type: "image_url", image_url: { url: imageBase64 } });
      if (options.overlayBase64) {
        contentParts.push({ type: "text", text: "Above is the original. Below is the same image with RED paint marking areas to remove:" });
        contentParts.push({ type: "image_url", image_url: { url: options.overlayBase64 } });
      }
    } else if (imageBase64) {
      contentParts.push({ type: "image_url", image_url: { url: imageBase64 } });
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
        : "The following reference image shows the desired style/aesthetic. Use it as visual reference:";
      contentParts.push({ type: "text", text: refInstruction });
      contentParts.push({ type: "image_url", image_url: { url: options.referenceImage } });
    }

    const messages = [
      { role: "user", content: contentParts.length === 1 ? prompt : contentParts },
    ];

    const { response, errorBody } = await fetchWithRetry(
      "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gemini-2.0-flash-exp",
          messages,
          modalities: ["image", "text"],
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        const isDailyExhausted = errorBody && (errorBody.includes('"limit": 0') || errorBody.includes("limit: 0"));
        return res.status(429).json({
          error: isDailyExhausted
            ? "Daily AI quota exhausted. Please wait until tomorrow or upgrade to a paid Google AI plan."
            : "Rate limit exceeded. Please try again in a moment.",
        });
      }
      const errText = errorBody || (await response.text());
      console.error("AI API error:", response.status, errText);
      return res.status(500).json({ error: "AI generation failed. Please check the API key in Admin -> AI Settings." });
    }

    const data = await response.json();
    let generatedImages = [];

    const images = data.choices?.[0]?.message?.images || [];
    generatedImages = images.map((img) => img.image_url?.url || "").filter(Boolean);

    if (generatedImages.length === 0) {
      const parts = data.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData?.data) {
          generatedImages.push(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
        }
      }
    }

    res.json({
      images: generatedImages,
      text: data.choices?.[0]?.message?.content || "",
    });
  } catch (e) {
    console.error("ai-fashion-generate error:", e);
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
    const apiKey = getApiKey();
    if (!apiKey) {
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
      case "clothes-changer":
      default:
        fullPrompt = `Generate a high-quality product image of a clothing item on a clean white background. The clothing item is: ${prompt}. Show only the clothing item, no person wearing it. Professional e-commerce style product photography.`;
        break;
    }

    const { response, errorBody } = await fetchWithRetry(
      "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gemini-2.0-flash-exp",
          messages: [{ role: "user", content: fullPrompt }],
          modalities: ["image", "text"],
        }),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        const isDailyExhausted = errorBody && (errorBody.includes('"limit": 0') || errorBody.includes("limit: 0"));
        return res.status(429).json({
          error: isDailyExhausted
            ? "Daily AI quota exhausted. Please wait until tomorrow or upgrade to a paid Google AI plan."
            : "Rate limit exceeded. Please try again in a moment.",
        });
      }
      const errText = errorBody || (await response.text());
      console.error("AI API error:", response.status, errText);
      return res.status(500).json({ error: "AI generation failed. Check your API key in Admin -> AI Settings." });
    }

    const data = await response.json();
    let imageUrl = "";

    const choice = data.choices?.[0]?.message;
    const imgs = choice?.images || [];
    if (imgs.length > 0) imageUrl = imgs[0]?.image_url?.url || "";

    if (!imageUrl && choice?.content) {
      try {
        const parts = typeof choice.content === "string" ? [] : choice.content || [];
        for (const part of parts) {
          if (part?.inline_data?.data) {
            imageUrl = `data:${part.inline_data.mime_type || "image/png"};base64,${part.inline_data.data}`;
            break;
          }
        }
      } catch {}
    }

    if (!imageUrl) {
      const parts = data.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData?.data) {
          imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    if (!imageUrl) return res.status(400).json({ error: "No image was generated. Try a different prompt." });

    res.json({ image: imageUrl });
  } catch (e) {
    console.error("generate-style-image error:", e);
    res.status(500).json({ error: e.message || "Unknown error" });
  }
});

app.get("/api/health", (req, res) => {
  const key = getApiKey();
  res.json({ status: "ok", aiConfigured: !!key });
});

const PORT = process.env.API_PORT || 5001;
app.listen(PORT, "0.0.0.0", () => {
  const key = getApiKey();
  console.log(`API server running on port ${PORT}`);
  console.log(`Gemini API key: ${key ? "configured" : "NOT configured — add via Admin -> AI Settings"}`);
});
