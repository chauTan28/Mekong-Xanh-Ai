# MEKONG XANH AI 3.0 – AI Agent Đồng Tháp

## Hướng dẫn triển khai lên Netlify (3 bước)

1. **Tạo khóa API miễn phí:**
   - Truy cập https://aistudio.google.com/apikey -> bấm **Create API key** và sao chép khóa.

2. **Đẩy mã nguồn lên GitHub & kết nối Netlify:**
   - Giải nén thư mục này và tải toàn bộ các tệp lên kho lưu trữ GitHub của bạn (lưu ý: không kéo thả trực tiếp thư mục vào Netlify Drop vì Netlify cần chạy `npm install` để cài thư viện AI cho máy chủ Serverless).
   - Trên Netlify, chọn dự án **mekongxanhai** -> **Site configuration** -> **Build & deploy** -> kết nối tới kho GitHub vừa tạo.

3. **Gắn khóa API & kích hoạt máy chủ:**
   - Vào **Site configuration** -> **Environment variables** -> **Add a variable**.
   - Key: `GEMINI_API_KEY`
   - Value: *(dán chuỗi khóa API từ bước 1)*
   - Vào tab **Deploys** -> bấm **Trigger deploy** -> chọn **Clear cache and deploy site**.
