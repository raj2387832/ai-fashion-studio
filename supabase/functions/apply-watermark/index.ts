import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function getGeminiApiKey(): Promise<string | null> {
  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    const { data } = await supabaseAdmin
      .from("admin_settings")
      .select("setting_value, is_enabled")
      .eq("setting_key", "gemini_api_key")
      .eq("is_enabled", true)
      .maybeSingle();
    if (data?.setting_value) return data.setting_value;
  } catch (e) {
    console.error("Failed to read admin_settings:", e);
  }
  return null;
}

async function fetchWithRetry(url: string, options: RequestInit, maxRetries = 3): Promise<{ response: Response; errorBody?: string }> {
  let lastResponse: Response | null = null;
  let lastErrorBody = "";

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    lastResponse = await fetch(url, options);

    if (lastResponse.status !== 429) {
      return { response: lastResponse };
    }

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
      console.log(`Watermark rate limited, retrying in ${Math.round(waitMs)}ms (attempt ${attempt + 1}/${maxRetries})`);
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }

  return { response: lastResponse!, errorBody: lastErrorBody };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64 } = await req.json();

    if (!imageBase64) {
      return new Response(
        JSON.stringify({ image: imageBase64, watermarked: false }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get user from auth header
    const authHeader = req.headers.get("Authorization");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    let isFreePlan = true;

    if (authHeader) {
      const token = authHeader.replace("Bearer ", "");
      const { data: { user } } = await supabase.auth.getUser(token);

      if (user) {
        const { data: sub } = await supabase
          .from("user_subscriptions")
          .select("plan_id, plans(price)")
          .eq("user_id", user.id)
          .eq("status", "active")
          .maybeSingle();

        if (sub?.plans && (sub.plans as any).price > 0) {
          isFreePlan = false;
        }
      }
    }

    if (!isFreePlan) {
      return new Response(
        JSON.stringify({ image: imageBase64, watermarked: false }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if watermark is enabled
    const { data: settings } = await supabase
      .from("admin_settings")
      .select("setting_key, setting_value, is_enabled")
      .in("setting_key", [
        "watermark_enabled", "watermark_text", "watermark_logo_url",
        "watermark_opacity", "watermark_position", "watermark_font_size",
      ]);

    const settingsMap: Record<string, any> = {};
    if (settings) {
      for (const s of settings) {
        settingsMap[s.setting_key] = s;
      }
    }

    const wmEnabled = settingsMap["watermark_enabled"]?.is_enabled;
    if (!wmEnabled) {
      return new Response(
        JSON.stringify({ image: imageBase64, watermarked: false }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const wmText = settingsMap["watermark_text"]?.setting_value || "Upgrade to Pro";
    const wmOpacity = Number(settingsMap["watermark_opacity"]?.setting_value || "40") / 100;
    const wmPosition = settingsMap["watermark_position"]?.setting_value || "bottom-right";
    const wmFontSize = Number(settingsMap["watermark_font_size"]?.setting_value || "24");
    const wmLogoUrl = settingsMap["watermark_logo_url"]?.setting_value || "";

    const apiKey = await getGeminiApiKey();
    if (!apiKey) {
      return new Response(
        JSON.stringify({ image: imageBase64, watermarked: false }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const positionDesc = wmPosition === "center" ? "centered on the image"
      : wmPosition === "bottom-right" ? "in the bottom-right corner"
      : wmPosition === "bottom-left" ? "in the bottom-left corner"
      : wmPosition === "bottom-center" ? "centered at the bottom"
      : wmPosition === "top-right" ? "in the top-right corner"
      : wmPosition === "diagonal" ? "diagonally across the entire image, repeated"
      : "in the bottom-right corner";

    const logoInstruction = wmLogoUrl
      ? ` Also include a small logo/icon next to the text.`
      : "";

    const prompt = `Add a semi-transparent watermark to this image. The watermark text should read "${wmText}" placed ${positionDesc} with approximately ${Math.round(wmOpacity * 100)}% opacity. Use a font size that appears roughly ${wmFontSize}px. The watermark should be white text with a subtle drop shadow so it's visible on any background.${logoInstruction} Do NOT change anything else about the image - keep the original image exactly the same, only add the watermark overlay.`;

    const contentParts: any[] = [
      { type: "text", text: prompt },
      { type: "image_url", image_url: { url: imageBase64 } },
    ];

    if (wmLogoUrl) {
      contentParts.push({ type: "text", text: "Here is the logo to include in the watermark:" });
      contentParts.push({ type: "image_url", image_url: { url: wmLogoUrl } });
    }

    const { response, errorBody } = await fetchWithRetry(
      `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gemini-2.5-flash-image",
          messages: [{ role: "user", content: contentParts }],
          modalities: ["image", "text"],
        }),
      }
    );

    if (!response.ok) {
      console.error("Watermark AI error:", response.status, errorBody || "");
      // Watermark failure is non-critical — return original image
      return new Response(
        JSON.stringify({ image: imageBase64, watermarked: false }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();

    // Extract image from response
    let watermarkedImage = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;

    // Fallback: Gemini native format
    if (!watermarkedImage) {
      const parts = data.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData?.data) {
          watermarkedImage = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    return new Response(
      JSON.stringify({
        image: watermarkedImage || imageBase64,
        watermarked: !!watermarkedImage,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("apply-watermark error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
