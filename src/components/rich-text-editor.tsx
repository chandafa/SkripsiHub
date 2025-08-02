// src/components/rich-text-editor.tsx
"use client";

import React from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css'; // Import styles
import { Bold, Italic, Underline } from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  readOnly?: boolean;
}

const modules = {
  toolbar: '#toolbar',
};

const formats = [
  'header',
  'bold', 'italic', 'underline', 'strike', 'blockquote',
  'list', 'bullet', 'indent',
  'link', 'image'
];

const CustomToolbar = () => (
    <div id="toolbar" className="flex items-center gap-2 p-2 border-b bg-muted rounded-t-md">
      <div className="flex items-center gap-1">
        <button className="ql-bold flex items-center justify-center h-8 w-8 hover:bg-accent rounded">
            <Bold size={18} />
        </button>
        <button className="ql-italic flex items-center justify-center h-8 w-8 hover:bg-accent rounded">
            <Italic size={18} />
        </button>
        <button className="ql-underline flex items-center justify-center h-8 w-8 hover:bg-accent rounded">
            <Underline size={18} />
        </button>
      </div>
    </div>
);

const RichTextEditor = React.forwardRef<ReactQuill, RichTextEditorProps>(({ value, onChange, readOnly = false }, ref) => {
  return (
    <div className="bg-background rounded-md border">
      {!readOnly && <CustomToolbar />}
      <ReactQuill
        ref={ref}
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        formats={formats}
        readOnly={readOnly}
        className="rich-text-editor"
        placeholder="Tulis konten di sini..."
      />
      <style jsx global>{`
        .ql-toolbar {
            display: none; /* Hide default toolbar */
        }
        .ql-container.ql-snow {
          border: none;
        }
        .ql-editor {
          min-height: 55vh;
          font-family: 'Times New Roman', serif;
          font-size: 1rem; /* approx 12pt */
          line-height: 1.5;
          padding: 1.5rem;
        }
        .ql-editor.ql-blank::before{
            font-style: normal;
            font-family: 'PT Sans', sans-serif;
            color: hsl(var(--muted-foreground));
            font-size: 0.875rem; /* md:text-sm */
        }
      `}</style>
    </div>
  );
});

RichTextEditor.displayName = "RichTextEditor";

export default RichTextEditor;
