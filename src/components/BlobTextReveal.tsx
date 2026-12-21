"use client";

import * as React from "react";

type FontStyle = React.CSSProperties & {
  fontFamily?: string;
  fontWeight?: number | string;
  fontSize?: number | string;
  letterSpacing?: number | string;
  lineHeight?: number | string;
  variant?: string;
};

type Props = {
  prefix?: React.ReactNode;
  texts?: string[];
  font?: FontStyle;
  color?: string;
  prefixColor?: string;
  style?: React.CSSProperties;
};

const DEFAULT_FONT: FontStyle = {
  variant: "Bold",
  fontSize: "13px",
  textAlign: "left",
  fontFamily: "inherit",
  fontWeight: 600,
  lineHeight: "1.5em",
  letterSpacing: "-0.2px",
};

const DEFAULT_PREFIX = (
  <>
    Built by{" "}
    <a
      href="https://pofeiportfolio.vercel.app/"
      target="_blank"
      rel="noreferrer"
      className="hover:underline hover:text-[#121722] transition-colors cursor-pointer font-semibold text-[#121722]"
    >
      POFEI
    </a>
    . Powered by
  </>
);

export default function TextRevealBlur({
  prefix = DEFAULT_PREFIX,
  texts = ["AI"],
  font = DEFAULT_FONT,
  color = "#121722",
  prefixColor = "#777c86",
  style,
}: Props) {
  const displayText = (texts ?? []).find((t) => t.trim().length > 0) ?? "AI";
  const textAlign =
    (font.textAlign as React.CSSProperties["textAlign"]) ?? "left";
  const justifyContent =
    textAlign === "center"
      ? "center"
      : textAlign === "right" || textAlign === "end"
        ? "flex-end"
        : "flex-start";

  return (
    <div
      style={{
        ...font,
        width: "100%",
        height: "100%",
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent,
        gap: "0.35em",
        textAlign,
        ...style,
      }}
    >
      {prefix ? (
        <span style={{ color: prefixColor, whiteSpace: "pre" }}>{prefix}</span>
      ) : null}
      <span
        style={{
          display: "inline-block",
          color,
          letterSpacing: font.letterSpacing ?? "0em",
          lineHeight: font.lineHeight ?? 1.1,
          verticalAlign: "baseline",
        }}
      >
        {displayText}
      </span>
    </div>
  );
}
