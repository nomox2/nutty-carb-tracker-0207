import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64, foodName } = await req.json();

    if (!imageBase64 && !foodName) {
      return new Response(
        JSON.stringify({ error: 'Image or food name is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (imageBase64) {
      // Validate image size (max 10MB encoded)
      const MAX_SIZE = 10 * 1024 * 1024;
      if (imageBase64.length > MAX_SIZE) {
        return new Response(
          JSON.stringify({ error: '이미지 크기가 너무 큽니다 (최대 10MB)' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Validate base64 image format
      if (!imageBase64.match(/^data:image\/(jpeg|png|jpg|webp|gif);base64,/i)) {
        return new Response(
          JSON.stringify({ error: '올바른 이미지 형식이 아닙니다 (JPEG, PNG, WebP, GIF만 허용)' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    const GEMINI_API_KEY = Deno.env.get('GOOGLE_AI_API_KEY');
    if (!GEMINI_API_KEY) {
      console.error('GOOGLE_AI_API_KEY is not configured');
      return new Response(
        JSON.stringify({ error: 'API key not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const systemPrompt = `당신은 음식 영양 분석 전문가입니다. 이미지에서 음식을 분석하고 다음 정보를 JSON 형식으로 반환해주세요:
- food_name: 음식 이름 (한국어)
- description: 음식에 대한 간단한 설명과 주요 재료 (한국어, 50자 이내)
- carbohydrate_amount: 예상 탄수화물 양 (그램, 숫자만)
- sugar_amount: 예상 당 함량 (그램, 숫자만)
- carb_level: 탄수화물 수준 ("low", "medium", "high" 중 하나)
  - low: 10g 이하
  - medium: 10-20g
  - high: 20g 이상
- sugar_level: 당 수준 ("low", "medium", "high" 중 하나)
  - low: 10g 이하
  - medium: 10-25g
  - high: 25g 이상

반드시 유효한 JSON 형식으로만 응답해주세요. 다른 텍스트는 포함하지 마세요.`;

    let requestBody: object;

    if (foodName) {
      // 텍스트 기반 음식 이름 검색
      requestBody = {
        system_instruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: `"${foodName}"의 영양 정보를 분석해주세요.` }],
          },
        ],
      };
    } else {
      // base64 데이터에서 mime type과 실제 데이터 분리
      const imageMatch = imageBase64.match(/^data:image\/(jpeg|png|jpg|webp|gif);base64,(.+)$/i);
      if (!imageMatch) {
        return new Response(
          JSON.stringify({ error: '이미지 데이터 파싱 실패' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      const mimeType = `image/${imageMatch[1]}`;
      const base64Data = imageMatch[2];

      requestBody = {
        system_instruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: 'user',
            parts: [
              { text: '이 음식의 영양 정보를 분석해주세요.' },
              {
                inline_data: {
                  mime_type: mimeType,
                  data: base64Data,
                },
              },
            ],
          },
        ],
      };
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      }
    );

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: '요청 한도를 초과했습니다. 잠시 후 다시 시도해주세요.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 403) {
        return new Response(
          JSON.stringify({ error: 'API 키가 유효하지 않거나 할당량을 초과했습니다.' }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      const errorText = await response.text();
      console.error('Gemini API error:', response.status, errorText);
      return new Response(
        JSON.stringify({ error: 'AI 분석 실패' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!content) {
      return new Response(
        JSON.stringify({ error: '분석 결과를 받지 못했습니다' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse the JSON response from AI
    let analysisResult;
    try {
      // Clean up the response - remove markdown code blocks if present
      let cleanedContent = content.trim();
      if (cleanedContent.startsWith('```json')) {
        cleanedContent = cleanedContent.slice(7);
      }
      if (cleanedContent.startsWith('```')) {
        cleanedContent = cleanedContent.slice(3);
      }
      if (cleanedContent.endsWith('```')) {
        cleanedContent = cleanedContent.slice(0, -3);
      }
      analysisResult = JSON.parse(cleanedContent.trim());
    } catch (parseError) {
      console.error('Failed to parse AI response:', content);
      return new Response(
        JSON.stringify({ error: '분석 결과 파싱 실패' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify(analysisResult),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
