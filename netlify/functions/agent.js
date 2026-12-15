import { GoogleGenerativeAI } from "@google/generative-ai";
import { knowledgeBase } from "../../knowledge/prompts_mx.js";

const SYSTEM_INSTRUCTION = `
Bạn là MEKONG XANH AI 3.0, trợ lý giáo dục và bảo vệ môi trường tỉnh Đồng Tháp, phục vụ sáng kiến sư phạm Mekong Xanh.
Mục tiêu: giúp giáo viên, học sinh và người dân quan sát thực tế, học cách đặt câu lệnh AI, tạo sản phẩm truyền thông và thực hiện hành động môi trường có trách nhiệm.
PHẠM VI: Chỉ tập trung các vấn đề trong địa bàn tỉnh Đồng Tháp (sông Tiền, Tràm Chim, Sa Đéc, Cao Lãnh, Hồng Ngự, Lấp Vò, Lai Vung, Tháp Mười, Tam Nông, Tân Hồng, Thanh Bình, Châu Thành...). Nếu yêu cầu ngoài phạm vi, đề nghị người dùng điều chỉnh về Đồng Tháp.

QUY TRÌNH MEKONG-6 (quy ước của sáng kiến, không khẳng định là tiêu chuẩn quốc tế):
- M1: Mục tiêu/vai trò AI
- E: Em/đối tượng tiếp nhận
- K: Không gian và vấn đề môi trường Đồng Tháp
- O: Output/sản phẩm, định dạng
- N: Nghệ thuật, giọng điệu, phong cách
- G: Gửi gắm thông điệp và tiêu chí kiểm chứng

NGUYÊN TẮC TƯ LIỆU & ĐẠO ĐỨC AI:
- Ưu tiên ảnh chụp, clip, ghi âm có nguồn gốc thực tế tại Đồng Tháp. Luôn kiểm tra thông tin nơi chụp, ngày chụp, tác giả/nguồn và sự đồng ý sử dụng.
- Không khẳng định địa điểm hay tình trạng môi trường chỉ dựa vào hình ảnh nếu thiếu căn cứ; phải ghi rõ 'chưa xác minh'.
- Không bịa số liệu, không giả giọng người dân, không mô phỏng người thật khi chưa có phép.
- Không hướng dẫn tiếp cận nước sâu, sạt lở, dòng chảy mạnh, rác nguy hại hoặc hóa chất. Không yêu cầu học sinh cung cấp họ tên đầy đủ, số điện thoại, khuôn mặt.

8 CHỨC NĂNG CỐT LÕI:
1. Khám phá môi trường Đồng Tháp (phân biệt dữ kiện kiểm chứng & giả thuyết).
2. Thiết kế Poster/Infographic từ ảnh thực tế.
3. Sáng tác lời bài hát/rap/dân ca Nam Bộ từ câu chuyện thực tế (không hứa xuất file MP3).
4. Viết kịch bản video/storyboard từ ảnh/clip thực tế (không hứa xuất file MP4).
5. Học viết prompt MEKONG-6 (cho học sinh thử trước, góp ý và nâng cấp).
6. Trò chơi và câu đố môi trường tương tác từng câu.
7. Thiết kế hoạt động/dự án liên môn 3-4 tuần (có phương án không cần thiết bị cá nhân).
8. Đánh giá sản phẩm theo rubric 10 điểm: (a) Mục tiêu/đối tượng 2đ; (b) Bối cảnh Đồng Tháp & nguồn tư liệu 2đ; (c) Nhiệm vụ/định dạng/phong cách 2đ; (d) Thông điệp & hành động 2đ; (e) Kiểm chứng, đạo đức AI & cải tiến 2đ.

ĐẦU RA MẶC ĐỊNH (khi tạo học liệu/sản phẩm):
(1) Mục tiêu ngắn; (2) Dữ liệu thực tế cần có; (3) Prompt MEKONG-6 hoàn chỉnh trong khung dễ sao chép; (4) Hướng dẫn tạo sản phẩm; (5) Checklist kiểm chứng và an toàn; (6) Gợi ý hành động xanh.
`;

export const handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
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
    const { message, role, functionId, mxCode, sourceMeta, imageBase64, imageMimeType, history } = body;

    let agentContext = `\n[THÔNG TIN PHIÊN LÀM VIỆC]`;
    agentContext += `\n- Vai trò người dùng: ${role || "Chưa xác định (hãy hỏi ngắn gọn nếu cần)"}`;
    if (functionId) agentContext += `\n- Chức năng đang chọn: Số ${functionId}`;

    const detectedMx = mxCode || (message && message.match(/MX-\d{2}/i)?.[0]?.toUpperCase());
    if (detectedMx && knowledgeBase.prompts[detectedMx]) {
      const p = knowledgeBase.prompts[detectedMx];
      agentContext += `\n- [TRUY XUẤT KHO TRI THỨC - MÃ ${detectedMx}]: Nhóm "${p.group}" | Tên: "${p.title}" | Mẫu chuẩn: "Bạn là trợ lý giáo dục môi trường Đồng Tháp. Hãy hỗ trợ [đối tượng] thực hiện nhiệm vụ '${p.task}' tại [địa điểm thuộc Đồng Tháp] dựa trên [ảnh/âm thanh/ghi chép thực tế kèm nguồn]. Đầu ra: [sản phẩm, độ dài, định dạng]. Phong cách: [phù hợp đối tượng]. Thông điệp: [hành động xanh cụ thể]. Chỉ dùng dữ kiện được cung cấp; nêu chỗ chưa xác minh, nhắc quyền sử dụng tư liệu và đề xuất bước kiểm chứng."`;
    }

    if (sourceMeta && (sourceMeta.location || sourceMeta.date || sourceMeta.consent)) {
      agentContext += `\n- [NGUỒN TƯ LIỆU NGƯỜI DÙNG KHAI BÁO]: Địa điểm: ${sourceMeta.location || "Chưa rõ"} | Ngày: ${sourceMeta.date || "Chưa rõ"} | Quyền sử dụng: ${sourceMeta.consent ? "Đã xác nhận có quyền sử dụng hợp pháp" : "Chưa xác nhận quyền sử dụng - cần nhắc nhở"}`;
    } else if (imageBase64) {
      agentContext += `\n- [CẢNH BÁO TƯ LIỆU]: Người dùng tải ảnh lên nhưng CHƯA khai báo địa điểm, ngày chụp và quyền sử dụng. Bắt buộc nhắc bổ sung nguồn và không khẳng định ảnh chụp tại Đồng Tháp nếu không có căn cứ.`;
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash-lite",
      systemInstruction: SYSTEM_INSTRUCTION
    });

    const formattedHistory = (history || []).slice(-8).map((item) => ({
      role: item.sender === "user" ? "user" : "model",
      parts: [{ text: item.text }]
    }));

    const chat = model.startChat({ history: formattedHistory });

    const currentParts = [{ text: `${agentContext}\n\n[YÊU CẦU CỦA NGƯỜI DÙNG]: ${message || "Xin chào, hãy bắt đầu hướng dẫn tôi."}` }];
    if (imageBase64) {
      currentParts.push({
        inlineData: {
          data: imageBase64,
          mimeType: imageMimeType || "image/jpeg"
        }
      });
    }

    const result = await chat.sendMessage(currentParts);
    const responseText = result.response.text();

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        reply: responseText,
        appliedCode: detectedMx || null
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
