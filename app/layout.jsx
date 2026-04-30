import "./globals.css";

export const metadata = {
  metadataBase: new URL("https://kb-7-icecream-bet.vercel.app"),
  title: "ICECREAM QUEST",
  description: "KB-7 603호 Lunch Battle 기록장",
  openGraph: {
    title: "ICECREAM QUEST",
    description: "KB-7 603호 Lunch Battle 기록장",
    type: "website",
    locale: "ko_KR",
    images: [
      {
        url: "/og-icecream.png",
        width: 268,
        height: 180,
        alt: "아이스크림 내기 미리보기",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ICECREAM QUEST",
    description: "KB-7 603호 Lunch Battle 기록장",
    images: ["/og-icecream.png"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
