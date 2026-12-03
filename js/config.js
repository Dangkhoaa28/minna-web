/**
 * Cấu hình mặc định của ứng dụng.
 * Khoá publishable của Supabase được phép công khai: dữ liệu được bảo vệ bằng Row Level Security.
 * KHÔNG đặt khoá sb_secret_... hay service_role vào đây.
 */
window.MINNA_CONFIG = {
  supabase: {
    url: 'https://cpjltnvqieeknoajtjrh.supabase.co',
    anonKey: 'sb_publishable_b2oYsRyg8DXkFZ-aAMCBQQ_-PBxnq6N',
  },
};
