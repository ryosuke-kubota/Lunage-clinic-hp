import type { Metadata } from "next";

// 裏URL。検索に出さない（robots.txt・サイトマップにも載せない）
export const metadata: Metadata = {
  title: "Merry Christmas｜LUNAGE CLINIC",
  description: "ルナージュクリニックからのクリスマスギフト",
  robots: { index: false, follow: false, nocache: true },
  openGraph: {
    title: "Merry Christmas｜LUNAGE CLINIC",
    description: "クリスマスギフトが届いています",
    images: ["/gift/intro.jpg"],
  },
};

export default function GiftLayout({ children }: { children: React.ReactNode }) {
  return children;
}
