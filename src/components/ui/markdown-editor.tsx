"use client";

import dynamic from "next/dynamic";
import { useTheme } from "@/components/theme/theme-provider";
import "@uiw/react-md-editor/markdown-editor.css";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false });

type MarkdownEditorProps = {
  height?: number;
  onChange: (value: string) => void;
  value: string;
};

export function MarkdownEditor({ height = 360, onChange, value }: MarkdownEditorProps) {
  const { theme } = useTheme();

  return (
    <div
      className="overflow-hidden rounded-md border border-input bg-card shadow-sm [&_.w-md-editor]:border-0 [&_.w-md-editor]:shadow-none [&_.w-md-editor-toolbar]:border-border"
      data-color-mode={theme}
    >
      <MDEditor
        height={height}
        onChange={(next) => onChange(next ?? "")}
        preview="edit"
        value={value}
        visibleDragbar={false}
      />
    </div>
  );
}
