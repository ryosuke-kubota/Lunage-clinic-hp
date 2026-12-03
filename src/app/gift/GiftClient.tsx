"use client";

import { useEffect, useRef, useState } from "react";

// URLの ?d=（Base64URLのJSON）から読み取るギフト情報。購入金額は扱わない
type Gift = {
  to: string; // お相手
  plan: string; // プラン名
  menu: string; // 施術内容
  msg: string; // メッセージ（改行可）
  from: string; // 贈り主
  exp: string; // 有効期限
  no: string; // 管理番号
};

const SAMPLE: Gift = {
  to: "〇〇さん",
  plan: "ソフウェーブ 全顔",
  menu: "ソフウェーブ 全顔（表面麻酔つき）",
  msg: "ハッピー・クリスマス！\nゆっくり楽しんでね。",
  from: "△△より",
  exp: "2027年3月31日",
  no: "LN-2026-000",
};

// 短縮URL用のプラン一覧（IDで指定する）
const PLANS: Record<number, { plan: string; menu: string }> = {
  1: { plan: "ソフウェーブ 全顔", menu: "ソフウェーブ 全顔（表面麻酔つき）" },
};

const LINE_URL = "https://lin.ee/teAI9dY";
const clip = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

function decode(param: string): Gift | null {
  try {
    const b64 = param.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
    const json = new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
    const o = JSON.parse(json);
    // 短縮形：[お相手, メッセージ, 管理番号, プランID, 贈り主, 有効期限]
    if (Array.isArray(o)) {
      const preset = PLANS[Number(o[3])];
      if (!preset) return null;
      return {
        to: clip(o[0], 40),
        msg: clip(o[1], 600),
        no: clip(o[2], 40),
        plan: preset.plan,
        menu: preset.menu,
        from: clip(o[4], 40),
        exp: clip(o[5], 40),
      };
    }
    return {
      to: clip(o.to, 40),
      plan: clip(o.plan, 80),
      menu: clip(o.menu, 200),
      msg: clip(o.msg, 600),
      from: clip(o.from, 40),
      exp: clip(o.exp, 40),
      no: clip(o.no, 40),
    };
  } catch {
    return null;
  }
}

type Stage = "closed" | "opening" | "opened";

export default function GiftClient() {
  const [gift, setGift] = useState<Gift>(SAMPLE);
  const [isSample, setIsSample] = useState(true);
  const [stage, setStage] = useState<Stage>("closed");
  const [reduced, setReduced] = useState(false);
  const ribbon = useRef<HTMLVideoElement>(null);
  const outro = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const d = new URLSearchParams(window.location.search).get("d");
    if (d) {
      const g = decode(d);
      if (g) {
        setGift(g);
        setIsSample(false);
      }
    }
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  const open = () => {
    if (reduced) {
      setStage("opened");
      return;
    }
    setStage("opening");
    ribbon.current?.play().catch(() => setStage("opened"));
  };
  const again = () => {
    setStage("closed");
    if (ribbon.current) ribbon.current.currentTime = 0;
    if (outro.current) outro.current.currentTime = 0;
  };

  useEffect(() => {
    if (stage === "opened") outro.current?.play().catch(() => {});
  }, [stage]);

  const vid = "absolute inset-0 h-full w-full object-cover transition-opacity duration-[1800ms] ease-in-out";

  return (
    <main className="relative min-h-[100svh] overflow-hidden bg-[#3b0a14] text-[#f8f1e4]">
      {/* 背景動画：開封前＝ショーウィンドウ、開封中＝リボン、開封後＝きらめき */}
      <video className={`${vid} ${stage === "closed" ? "opacity-100" : "opacity-0"}`} src="/gift/intro.mp4" poster="/gift/intro.jpg" autoPlay={!reduced} muted loop playsInline aria-hidden />
      <video
        ref={ribbon}
        className={`${vid} ${stage === "opening" ? "opacity-100" : "opacity-0"}`}
        src="/gift/ribbon.mp4"
        poster="/gift/ribbon.jpg"
        muted
        playsInline
        preload="auto"
        aria-hidden
        onTimeUpdate={(e) => {
          // リボンが解けきったら、終わりを待たずに重ねてなめらかに切り替える
          if (e.currentTarget.currentTime >= 4.6) setStage("opened");
        }}
        onEnded={() => setStage("opened")}
      />
      <video ref={outro} className={`${vid} ${stage === "opened" ? "opacity-100" : "opacity-0"}`} src="/gift/outro.mp4" poster="/gift/outro.jpg" muted playsInline preload="auto" aria-hidden />
      <div className="absolute inset-0 bg-[#2a0510]/45" aria-hidden />

      {isSample && (
        <p className="absolute left-0 right-0 top-3 z-20 text-center text-xs text-[#f8f1e4]/80">サンプル表示</p>
      )}

      {stage === "closed" && (
        <section className="relative z-10 mx-auto flex min-h-[100svh] max-w-md flex-col items-center justify-center px-6 text-center">
          <p className="font-shippori text-sm tracking-[0.4em] text-[#e6cf9f]">LUNAGE CLINIC</p>
          <h1 className="mt-6 font-serif text-4xl italic tracking-wide text-[#f8f1e4] md:text-5xl">Merry Christmas</h1>
          <div className="mx-auto mt-6 h-px w-12 bg-[#e6cf9f]" />
          <p className="mt-6 font-shippori text-lg tracking-widest">{gift.to} へ</p>
          <button
            onClick={open}
            className="mt-12 rounded-full border border-[#e6cf9f] bg-[#7a1426]/90 px-10 py-4 font-shippori text-base tracking-[0.15em] text-[#f8f1e4] shadow-lg transition hover:bg-[#8f1a30]"
          >
            ギフトを開封する
          </button>
        </section>
      )}

      {stage === "opened" && (
        <section className="relative z-10 mx-auto flex min-h-[100svh] max-w-md flex-col justify-center px-5 py-10">
          <div className="gift-fade rounded-2xl border border-[#d8bd86] bg-[#fbf5e8] px-6 py-9 text-center text-[#4a1420] shadow-2xl">
            <p className="font-shippori text-xs tracking-[0.4em] text-[#a3803f]">LUNAGE CLINIC</p>
            <h1 className="mt-3 font-serif text-3xl italic">Merry Christmas</h1>
            <div className="mx-auto mt-4 h-px w-10 bg-[#c9a766]" />
            <p className="mt-5 font-shippori text-lg">{gift.to} へ</p>

            <dl className="mt-6 space-y-4 text-left font-shippori text-[15px] leading-relaxed">
              <div>
                <dt className="text-xs tracking-widest text-[#a3803f]">プラン</dt>
                <dd className="mt-1 text-lg">{gift.plan}</dd>
              </div>
              <div>
                <dt className="text-xs tracking-widest text-[#a3803f]">施術内容</dt>
                <dd className="mt-1">{gift.menu}</dd>
              </div>
            </dl>

            <p className="mt-6 whitespace-pre-wrap rounded-lg bg-white/70 px-4 py-4 text-left font-shippori text-[15px] leading-[1.9]">
              {gift.msg}
            </p>
            {gift.from && <p className="mt-3 text-right font-shippori text-sm">{gift.from}</p>}

            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#d8bd86]/60 pt-5 text-left font-shippori text-sm">
              {gift.exp && (
                <div>
                  <p className="text-xs tracking-widest text-[#a3803f]">有効期限</p>
                  <p className="mt-1">{gift.exp}</p>
                </div>
              )}
              <div>
                <p className="text-xs tracking-widest text-[#a3803f]">管理番号</p>
                <p className="mt-1 break-all">{gift.no}</p>
              </div>
            </div>

            <a
              href={LINE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 block rounded-full bg-[#7a1426] px-6 py-4 font-shippori text-base tracking-wider text-white transition hover:bg-[#8f1a30]"
            >
              公式LINEから予約する
            </a>
            <p className="mt-3 font-shippori text-xs leading-relaxed text-[#4a1420]/70">
              ご予約の際に、管理番号をお伝えください。
            </p>
            <button onClick={again} className="mt-5 font-shippori text-sm text-[#7a1426] underline underline-offset-4">
              もう一度開封する
            </button>
          </div>
        </section>
      )}

      <style>{`@keyframes giftfade{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}.gift-fade{animation:giftfade 1.4s ease 2s both}@media (prefers-reduced-motion:reduce){.gift-fade{animation:none}}`}</style>
    </main>
  );
}
