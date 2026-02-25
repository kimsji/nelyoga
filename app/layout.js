import "./globals.css";

export const metadata = {
  title: "체험단 관리 대시보드",
  description: "요가원 체험단 운영 관리",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
