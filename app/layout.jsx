import "./globals.css";

export const metadata = {
  title: "점심 가위바위보 아이스크림 내기",
  description: "점심 내기 기록과 통계를 남기는 웹앱",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
