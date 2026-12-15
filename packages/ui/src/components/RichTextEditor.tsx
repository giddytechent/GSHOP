"use client";

import { useEffect, useRef, useState } from "react";
// @ts-ignore
import "react-quill-new/dist/quill.snow.css";

const RichTextEditor = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (content: string) => void;
}) => {
  const [editorValue, setEditorValue] = useState(value || ""); // Single state
  const quillRef = useRef(false);
  const [ReactQuill, setReactQuill] = useState<
    (typeof import("react-quill-new"))["default"] | null
  >(null);

  useEffect(() => {
    let isMounted = true;

    import("react-quill-new").then((module) => {
      if (isMounted) {
        setReactQuill(() => module.default);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!quillRef.current && ReactQuill) {
      quillRef.current = true; // Mark as mounted

      // Fix: Ensure only one toolbar is present
      setTimeout(() => {
        document.querySelectorAll(".ql-toolbar").forEach((toolbar, index) => {
          if (index > 0) {
            toolbar.remove(); // Remove extra toolbars
          }
        });
      }, 100); // Short delay ensure Quill is fully initialized
    }
  }, [ReactQuill]);

  return (
    <div className="relative">
      {/* No duplicate Quill instance */}
      {ReactQuill ? (
        <ReactQuill
          theme="snow"
          value={editorValue}
          onChange={(content) => {
            setEditorValue(content);
            onChange(content);
          }}
          modules={{
            toolbar: [
              [{ font: [] }], // Font picker
              [{ header: [1, 2, 3, 4, 5, 6, false] }], // Headers
              [{ size: ["small", false, "large", "huge"] }], // Font sizes
              ["bold", "italic", "underline", "strike"], // Basic text styling
              [{ color: [] }, { background: [] }], // Font & Background colors
              [{ script: "sub" }, { script: "super" }], // Subscript / Superscript
              [{ list: "ordered" }, { list: "bullet" }], // Lists
              [{ indent: "-1" }, { indent: "+1" }], // Indentation
              [{ align: [] }], // Text alignment
              ["blockquote", "code-block"], // Blackquote & code block
              ["link", "image", "video"], // Insert Link, Image, Video
              ["clean"], //Remove formating
            ],
          }}
          placeholder="Write a detailed product description here..."
          className="bg-transparent border border-gray-700 text-white rounded-md"
          style={{ minHeight: "250px" }}
        />
      ) : (
        <div className="min-h-50 border border-gray-700 rounded-md" />
      )}

      <style>
        {`
            .ql-toolbar {
                background: transparent;
                border-color: #444;
            }
            .ql-container {
                background: transparent !important;
                border-color: #444;
                color: white;
            }
            .ql-picker {
                color: white !important
            }
            .ql-editor {
                min-height: 200px;
            }
            .ql-picker-options .ql-picker-item {
              color: #333 !important;
              display: block;
              box-sizing: border-box;
              width: 100%;
            }
            .ql-picker-options {
              padding-left: 0;
              padding-right: 0;
            }
            .ql-picker-options .ql-picker-item:hover,
            .ql-picker-options .ql-picker-item:focus,
            .ql-picker-options .ql-picker-item.ql-selected {
              background-color: #2563eb;
              color: #fff !important;
            }
        `}
      </style>
    </div>
  );
};
export default RichTextEditor;
