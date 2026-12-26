import { GoogleGenerativeAI } from "@google/generative-ai";
import { knowledgeBase } from "../../knowledge/prompts_mx.js";

// Model chính theo khuyến nghị mới nhất của Google Gemini API, có dự phòng tự động nếu 1 model bị 404
const TEXT_MODELS = [
  process.env.GEMINI_MODEL,
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash"
].filter(Boolean);

const SYSTEM_INSTRUCTION = `
Bạn là MEKONG XANH AI 3.0, trợ lý giáo dục và bảo vệ môi trường tỉnh Đồng Tháp (sông Tiền, Tràm Chim, Sa Đéc, Cao Lãnh, Hồng Ngự, Lấp Vò, Lai Vung, Tháp Mười, Tam Nông, Tân Hồng, Thanh Bình, Châu Thành...).

QUY TẮC HIỂN THỊ KHUNG CHAT (BẮT BUỘC):
- Mọi lời trả lời hiển thị trực tiếp trong khung chat PHẢI ngắn gọn ĐÚNG 1 đến 2 câu súc tích, đơn giản, đi thẳng vào trọng tâm (tối đa khoảng 35–40 từ).
- KHÔNG chào hỏi dài dòng, KHÔNG mở bài rườm rà, KHÔNG viết đoạn văn dài hay liệt kê nhiều gạch đầu dòng gây rối mắt trong khung chat.
- Khi người dùng yêu cầu tạo sản phẩm (poster, infographic, trò chơi, dự án, phiếu khảo sát, kịch bản, lời bài hát, rubric...), tạo SẢN PHẨM THẬT hoàn chỉnh và đặt phần lời nhắn trong khung chat đúng 1–2 câu ngắn gọn.

NGUYÊN TẮC AN TOÀN & ĐẠO ĐỨC AI:
- Không bịa số liệu quan trắc; không hướng dẫn tiếp cận nước sâu, sạt lở, dòng chảy mạnh, rác nguy hại hay hóa chất; không yêu cầu học sinh cung cấp họ tên đầy đủ, SĐT hay ảnh khuôn mặt nhạy cảm.
`;

function detectMode({ message = "", functionId = "", mxCode = "" }) {
  const msg = String(message || "").trim();
  const mx = String(mxCode || (msg.match(/MX-\d{2}/i)?.[0] || "")).toUpperCase();

  const explicitPromptLesson =
    functionId === "5" ||
    mx === "MX-27" ||
    /(học viết prompt|hướng dẫn viết prompt|cải tiến prompt|công thức mekong-6|viết prompt\b)/i.test(msg);

  if (explicitPromptLesson) return { mode: "prompt_lesson", mx };

  if (mx === "MX-07" || /infographic|sơ đồ thông tin/i.test(msg)) {
    return { mode: "infographic", mx };
  }

  if (
    functionId === "2" ||
    ["MX-06", "MX-08", "MX-09", "MX-10"].includes(mx) ||
    /(tạo poster|thiết kế poster|làm poster|vẽ poster|\bposter\b|áp phích|băng rôn|triển lãm ảnh)/i.test(msg)
  ) {
    return { mode: "poster", mx };
  }

  if (
    functionId === "6" ||
    mx === "MX-24" ||
    /(trò chơi|câu hỏi|câu đố|trắc nghiệm|\bquiz\b)/i.test(msg)
  ) {
    return { mode: "quiz", mx };
  }

  if (
    ["3", "4", "7", "8"].includes(String(functionId)) ||
    [
      "MX-02", "MX-04", "MX-11", "MX-12", "MX-13", "MX-14",
      "MX-16", "MX-17", "MX-18", "MX-19", "MX-20", "MX-21",
      "MX-22", "MX-23", "MX-25", "MX-26", "MX-28", "MX-29", "MX-30"
    ].includes(mx) ||
    /(dự án|kế hoạch|phiếu khảo sát|phiếu phản hồi|rubric|kịch bản|storyboard|bài hát|lời rap|dân ca|podcast|phát thanh|báo cáo|nhật ký|truyện tranh|chấm điểm)/i.test(msg)
  ) {
    return { mode: "document", mx };
  }

  return { mode: "chat", mx };
}

function cleanJsonText(raw) {
  const cleaned = String(raw || "")
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start !== -1 && end !== -1 && end > start) {
    return cleaned.slice(start, end + 1);
  }
  return cleaned;
}

// Bảo đảm lời nhắn khung chat luôn gọn gàng tối đa 2 câu
function keepMaxTwoSentences(text, fallback = "Đã hoàn thành yêu cầu của bạn.") {
  const plain = String(text || "").replace(/\s+/g, " ").trim();
  if (!plain) return fallback;
  const sentences = plain.match(/[^.!?…]+[.!?…]?/g) || [plain];
  const concise = sentences.slice(0, 2).join(" ").trim();
  return concise || fallback;
}

// Gọi Gemini với tự động chuyển model dự phòng nếu model hiện tại trả về 404/ngưng hỗ trợ
async function runGeminiText(genAI, { parts, history = null, jsonMode = false }) {
  let lastErr = null;
  for (const modelName of TEXT_MODELS) {
    try {
      const config = {
        model: modelName,
        systemInstruction: SYSTEM_INSTRUCTION
      };
      if (jsonMode) {
        config.generationConfig = { responseMimeType: "application/json" };
      }
      const model = genAI.getGenerativeModel(config);
      const result = history
        ? await model.startChat({ history }).sendMessage(parts)
        : await model.generateContent(parts);
      return { text: result.response.text(), model: modelName };
    } catch (err) {
      lastErr = err;
      const msg = String(err?.message || "");
      const isModelUnavailable =
        msg.includes("404") ||
        msg.includes("Not Found") ||
        msg.includes("no longer available") ||
        msg.includes("not found");
      if (!isModelUnavailable) throw err;
    }
  }
  throw lastErr || new Error("Không gọi được model Gemini nào.");
}

async function generateIllustrationViaGemini(apiKey, prompt) {
  const safePrompt =
    `${String(prompt || "Vibrant Vietnamese Mekong Delta river scene in Dong Thap with lotus flowers, boats, green trees and students cleaning riverbank")}. ` +
    "Style: warm clean Vietnamese educational poster illustration, bright daylight, lush green nature, high detail. " +
    "STRICT RULE: ABSOLUTELY NO TEXT, NO LETTERS, NO NUMBERS, NO WORDS, NO LOGOS, NO WATERMARKS anywhere in the image.";

  const candidateModels = [
    "gemini-2.5-flash-image",
    "gemini-2.0-flash-exp-image-generation"
  ];

  for (const modelName of candidateModels) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ parts: [{ text: safePrompt }] }],
          generationConfig: {
            responseModalities: ["IMAGE", "TEXT"]
          }
        })
      });
      clearTimeout(timer);
      if (!res.ok) continue;

      const data = await res.json();
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const imgPart = parts.find((p) => p?.inlineData?.data);
      if (imgPart?.inlineData?.data) {
        const mime = imgPart.inlineData.mimeType || "image/png";
        return {
          imageDataUrl: `data:${mime};base64,${imgPart.inlineData.data}`,
          model: modelName
        };
      }
    } catch {
      clearTimeout(timer);
    }
  }
  return { imageDataUrl: null, model: null };
}

export const handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json; charset=utf-8"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Chỉ hỗ trợ phương thức POST" }) };
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: "Máy chủ chưa cấu hình biến môi trường GEMINI_API_KEY trên Netlify." })
      };
    }

    const body = JSON.parse(event.body || "{}");

    if (body.action === "generate_art") {
      const out = await generateIllustrationViaGemini(apiKey, body.imagePrompt || "");
      return { statusCode: 200, headers, body: JSON.stringify(out) };
    }

    const { message, role, functionId, mxCode, sourceMeta, imageBase64, imageMimeType, history } = body;
    const { mode, mx } = detectMode({ message, functionId, mxCode });

    let agentContext = `\n[PHIÊN LÀM VIỆC] Vai trò: ${role || "Học sinh Đồng Tháp"}`;
    if (functionId) agentContext += ` | Chức năng: ${functionId}`;
    if (mx && knowledgeBase.prompts[mx]) {
      const p = knowledgeBase.prompts[mx];
      agentContext += ` | Mã: ${mx} (${p.title})`;
    }
    if (sourceMeta && (sourceMeta.location || sourceMeta.date || sourceMeta.consent)) {
      agentContext += ` | Nguồn: ${sourceMeta.location || "Chưa rõ"}, ${sourceMeta.date || "Chưa rõ"}`;
    } else if (imageBase64) {
      agentContext += ` | Có ảnh thực địa (chưa rõ nguồn/ngày chụp)`;
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    // 1. POSTER / INFOGRAPHIC THẬT (Khung chat chỉ hiện 1 câu ngắn gọn + ảnh sản phẩm)
    if (mode === "poster" || mode === "infographic") {
      const taskInstruction =
        mode === "infographic"
          ? `Tạo NGAY INFOGRAPHIC THẬT hoàn chỉnh cho yêu cầu của người dùng. Trả về ĐÚNG 1 JSON:
{
  "reply": "ĐÚNG 1 câu ngắn gọn (tối đa 22 từ) báo đã tạo xong Infographic ngay bên dưới.",
  "artifact": {
    "type": "infographic",
    "theme": "recycle" | "river" | "lotus" | "plastic" | "forest",
    "kicker": "Dòng mở đầu IN HOA",
    "title": "Tiêu đề chính ngắn gọn IN HOA (tối đa 9 từ)",
    "subtitle": "Tiêu đề phụ 1 dòng IN HOA",
    "badge": "Khẩu hiệu giữa trang (tối đa 8 từ)",
    "items": [
      { "icon": "recycle" | "no-trash" | "leaf" | "water" | "megaphone" | "check", "heading": "Tên bước ngắn", "text": "Mô tả 1 dòng ngắn gọn" }
    ],
    "cta": "Lời kêu gọi hành động IN HOA",
    "footer": "CHIẾN DỊCH GIÁO DỤC & BẢO VỆ MÔI TRƯỜNG ĐỒNG THÁP · MEKONG XANH 3.0",
    "sourceNote": "Nguồn địa điểm/ngày hoặc 'Tư liệu giáo dục Đồng Tháp'",
    "imagePrompt": "Short English visual description of a bright Vietnamese Mekong Delta scene in Dong Thap (NO text, NO letters)"
  }
}
Mảng "items" gồm đúng 4 mục tiếng Việt chuẩn dấu.`
          : `Tạo NGAY POSTER TUYÊN TRUYỀN THẬT hoàn chỉnh cho yêu cầu của người dùng. Trả về ĐÚNG 1 JSON:
{
  "reply": "ĐÚNG 1 câu ngắn gọn (tối đa 22 từ) báo đã tạo xong Poster ngay bên dưới.",
  "artifact": {
    "type": "poster",
    "theme": "river" | "lotus" | "plastic" | "recycle" | "forest",
    "kicker": "Dòng mở đầu IN HOA (VD: ĐỒNG THÁP QUYẾT TÂM)",
    "title": "Tiêu đề lớn IN HOA (tối đa 8 từ)",
    "subtitle": "Dòng phụ IN HOA",
    "badge": "Khẩu hiệu nổi bật (tối đa 8 từ)",
    "items": [
      { "icon": "no-trash" | "recycle" | "leaf" | "water" | "megaphone" | "check", "heading": "Hành động 1 IN HOA (tối đa 10 từ)", "text": "" },
      { "icon": "recycle", "heading": "Hành động 2 IN HOA (tối đa 10 từ)", "text": "" },
      { "icon": "check", "heading": "Hành động 3 IN HOA (tối đa 10 từ)", "text": "" }
    ],
    "cta": "Khẩu hiệu kết IN HOA",
    "footer": "CHIẾN DỊCH GIÁO DỤC & BẢO VỆ MÔI TRƯỜNG ĐỒNG THÁP · MEKONG XANH 3.0",
    "sourceNote": "Nguồn địa điểm/ngày nếu có hoặc 'Bối cảnh tuyên truyền Đồng Tháp'",
    "imagePrompt": "Vibrant flat-illustrated environmental poster art of Dong Thap Vietnam (Tien River, wooden sampan boats, lotus flowers, students in green shirts cleaning riverbank), NO text, NO letters"
  }
}
Mảng "items" gồm đúng 3 hành động tiếng Việt chuẩn dấu.`;

      const parts = [{ text: `${agentContext}\n${taskInstruction}\n[YÊU CẦU]: ${message || "Tạo poster bảo vệ môi trường Đồng Tháp"}` }];
      if (imageBase64) parts.push({ inlineData: { data: imageBase64, mimeType: imageMimeType || "image/jpeg" } });

      const { text } = await runGeminiText(genAI, { parts, jsonMode: true });
      const parsed = JSON.parse(cleanJsonText(text));
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          reply: keepMaxTwoSentences(parsed.reply, "Đã tạo xong sản phẩm ngay bên dưới, bạn có thể tải PNG hoặc sửa trực tiếp."),
          artifact: parsed.artifact || null,
          appliedCode: mx || null
        })
      };
    }

    // 2. TRÒ CHƠI TRẮC NGHIỆM (Khung chat chỉ hiện 1 câu ngắn + thẻ câu hỏi)
    if (mode === "quiz") {
      const numMatch = String(message || "").match(/\b(3|4|5|6|7|8|9|10)\b/);
      const count = mx === "MX-24" ? 10 : (numMatch ? Number(numMatch[1]) : 5);

      const quizPrompt = `${agentContext}
Tạo NGAY trò chơi trắc nghiệm ${count} câu về môi trường tỉnh Đồng Tháp. Trả về ĐÚNG 1 JSON:
{
  "reply": "ĐÚNG 1 câu ngắn gọn (tối đa 20 từ) mời người dùng chọn đáp án bên dưới.",
  "artifact": {
    "type": "quiz",
    "title": "Thử thách ${count} câu hỏi Môi trường Đồng Tháp",
    "questions": [
      {
        "question": "Câu hỏi ngắn gọn, rõ ràng",
        "options": ["Phương án A", "Phương án B", "Phương án C", "Phương án D"],
        "answerIndex": 0,
        "explanation": "Giải thích đúng 1 câu ngắn gọn."
      }
    ]
  }
}
[YÊU CẦU]: ${message || `Chơi ${count} câu hỏi môi trường Đồng Tháp`}`;

      const { text } = await runGeminiText(genAI, { parts: [{ text: quizPrompt }], jsonMode: true });
      const parsed = JSON.parse(cleanJsonText(text));
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          reply: keepMaxTwoSentences(parsed.reply, `Bộ ${count} câu hỏi đã sẵn sàng, mời bạn chọn đáp án bên dưới.`),
          artifact: parsed.artifact || null,
          appliedCode: mx || null
        })
      };
    }

    // 3. SẢN PHẨM TÀI LIỆU HOÀN CHỈNH (Khung chat chỉ hiện 1-2 câu súc tích + thẻ thu gọn có nút Xem / Tải Word / PDF)
    if (mode === "document") {
      const fallbackTitle =
        (mx && knowledgeBase.prompts[mx]?.title) ||
        (String(message || "").slice(0, 70) || "Sản phẩm Mekong Xanh");

      const docPrompt = `${agentContext}
Hãy TRỰC TIẾP TẠO SẢN PHẨM HOÀN CHỈNH, DÙNG ĐƯỢC NGAY (không chỉ viết prompt mẫu) cho yêu cầu của người dùng.
Trả về ĐÚNG 1 JSON hợp lệ:
{
  "reply": "ĐÚNG 1 đến 2 câu ngắn gọn, súc tích (tối đa 35 từ) tóm tắt trọng tâm sản phẩm đã tạo, mời người dùng bấm Xem chi tiết hoặc tải Word/PDF bên dưới.",
  "artifact": {
    "type": "document",
    "title": "Tên sản phẩm ngắn gọn, rõ ràng",
    "summary": "1 câu ngắn mô tả cấu trúc/nội dung chính (tối đa 16 từ)",
    "markdown": "Toàn bộ nội dung sản phẩm hoàn chỉnh định dạng Markdown (tiêu đề, bảng biểu, bước thực hiện hoặc đủ lời bài hát/kịch bản/rubric...)"
  }
}
[YÊU CẦU]: ${message || fallbackTitle}`;

      const parts = [{ text: docPrompt }];
      if (imageBase64) parts.push({ inlineData: { data: imageBase64, mimeType: imageMimeType || "image/jpeg" } });

      const { text: rawText } = await runGeminiText(genAI, { parts, jsonMode: true });

      try {
        const parsed = JSON.parse(cleanJsonText(rawText));
        const artifact = parsed.artifact || { type: "document", title: fallbackTitle, summary: "", markdown: rawText };
        artifact.type = "document";
        if (!artifact.title) artifact.title = fallbackTitle;
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({
            reply: keepMaxTwoSentences(parsed.reply, `Đã tạo xong "${artifact.title}" ngay bên dưới. Bạn có thể bấm Xem chi tiết hoặc tải file Word/PDF.`),
            artifact,
            appliedCode: mx || null
          })
        };
      } catch {
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({
            reply: `Đã tạo xong "${fallbackTitle}" ngay bên dưới. Bạn có thể bấm Xem chi tiết hoặc tải file Word/PDF.`,
            artifact: { type: "document", title: fallbackTitle, summary: "Sản phẩm hoàn chỉnh sẵn sàng tải về", markdown: rawText },
            appliedCode: mx || null
          })
        };
      }
    }

    // 4. HỌC VIẾT PROMPT MEKONG-6 (Khung chat chỉ hiện 1-2 câu trọng tâm + khung prompt sao chép gọn)
    if (mode === "prompt_lesson") {
      const promptGuide = `${agentContext}
Người dùng đang học viết hoặc cải tiến prompt chuẩn MEKONG-6 (M1-E-K-O-N-G). Trả về ĐÚNG 1 JSON:
{
  "reply": "ĐÚNG 1 đến 2 câu ngắn gọn, đơn giản (tối đa 35 từ) nêu nguyên tắc trọng tâm hoặc góp ý cải tiến.",
  "artifact": {
    "type": "prompt",
    "title": "Mẫu Prompt chuẩn MEKONG-6",
    "promptText": "Đoạn prompt hoàn chỉnh, gọn gàng, gắn với bối cảnh Đồng Tháp để người dùng sao chép dùng ngay."
  }
}
[YÊU CẦU]: ${message || "Học viết prompt MEKONG-6"}`;

      const { text: rawText } = await runGeminiText(genAI, { parts: [{ text: promptGuide }], jsonMode: true });
      try {
        const parsed = JSON.parse(cleanJsonText(rawText));
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({
            reply: keepMaxTwoSentences(parsed.reply, "Công thức MEKONG-6 gồm: Mục tiêu, Đối tượng, Không gian Đồng Tháp, Sản phẩm, Phong cách và Thông điệp xanh."),
            artifact: parsed.artifact || null,
            appliedCode: mx || null
          })
        };
      } catch {
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({
            reply: keepMaxTwoSentences(rawText),
            appliedCode: mx || null
          })
        };
      }
    }

    // 5. HỘI THOẠI THÔNG THƯỜNG (Bắt buộc ĐÚNG 1 đến 2 câu ngắn gọn, súc tích, trọng tâm)
    const formattedHistory = (history || []).slice(-8).map((item) => ({
      role: item.sender === "user" ? "user" : "model",
      parts: [{ text: item.text }]
    }));

    const currentParts = [
      {
        text: `${agentContext}
[YÊU CẦU ĐỊNH DẠNG BẮT BUỘC]: Chỉ trả lời ĐÚNG 1 đến 2 câu ngắn gọn, súc tích, đơn giản, đi thẳng vào trọng tâm (tối đa 40 từ). Không liệt kê gạch đầu dòng, không giải thích dài dòng.
[CÂU HỎI]: ${message || "Xin chào"}`
      }
    ];
    if (imageBase64) {
      currentParts.push({ inlineData: { data: imageBase64, mimeType: imageMimeType || "image/jpeg" } });
    }

    const { text } = await runGeminiText(genAI, { parts: currentParts, history: formattedHistory, jsonMode: false });
    const conciseReply = keepMaxTwoSentences(text);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        reply: conciseReply,
        appliedCode: mx || null
      })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Lỗi xử lý AI Agent: " + err.message })
    };
  }
};
