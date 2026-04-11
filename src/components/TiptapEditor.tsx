import { EditorProvider, useCurrentEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';

import { useEffect } from 'react';

interface TiptapEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

// The toolbar component that uses the editor from context
const TiptapToolbar = () => {
  const { editor } = useCurrentEditor();

  if (!editor) {
    return null;
  }

  return (
    <div className="tiptap-toolbar flex flex-wrap gap-1 border-b border-slate-200 bg-slate-50/80 p-1 dark:border-slate-600 dark:bg-slate-800/50">
      <button
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={`rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-700 ${
          editor.isActive('bold') ? 'bg-slate-200 dark:bg-slate-600' : ''
        }`}
        title="Bold"
        type="button"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-4 h-4"
        >
          <path d="M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"></path>
          <path d="M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z"></path>
        </svg>
      </button>
      <button
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={`rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-700 ${
          editor.isActive('italic') ? 'bg-slate-200 dark:bg-slate-600' : ''
        }`}
        title="Italic"
        type="button"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-4 h-4"
        >
          <line x1="19" y1="4" x2="10" y2="4"></line>
          <line x1="14" y1="20" x2="5" y2="20"></line>
          <line x1="15" y1="4" x2="9" y2="20"></line>
        </svg>
      </button>
      <button
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={`rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-700 ${
          editor.isActive('heading', { level: 2 }) ? 'bg-slate-200 dark:bg-slate-600' : ''
        }`}
        title="Heading"
        type="button"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-4 h-4"
        >
          <path d="M6 4v6m0 10V10m12-6v6m0 10V10M8 10h8"></path>
        </svg>
      </button>
      <button
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={`rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-700 ${
          editor.isActive('bulletList') ? 'bg-slate-200 dark:bg-slate-600' : ''
        }`}
        title="Bullet List"
        type="button"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-4 h-4"
        >
          <line x1="8" y1="6" x2="21" y2="6"></line>
          <line x1="8" y1="12" x2="21" y2="12"></line>
          <line x1="8" y1="18" x2="21" y2="18"></line>
          <line x1="3" y1="6" x2="3.01" y2="6"></line>
          <line x1="3" y1="12" x2="3.01" y2="12"></line>
          <line x1="3" y1="18" x2="3.01" y2="18"></line>
        </svg>
      </button>
      <button
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={`rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-700 ${
          editor.isActive('orderedList') ? 'bg-slate-200 dark:bg-slate-600' : ''
        }`}
        title="Numbered List"
        type="button"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-4 h-4"
        >
          <line x1="10" y1="6" x2="21" y2="6"></line>
          <line x1="10" y1="12" x2="21" y2="12"></line>
          <line x1="10" y1="18" x2="21" y2="18"></line>
          <line x1="4" y1="6" x2="4" y2="6"></line>
          <line x1="4" y1="12" x2="4" y2="12"></line>
          <line x1="4" y1="18" x2="4" y2="18"></line>
        </svg>
      </button>
      <button
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        className={`rounded p-1 hover:bg-slate-100 dark:hover:bg-slate-700 ${
          editor.isActive('blockquote') ? 'bg-slate-200 dark:bg-slate-600' : ''
        }`}
        title="Quote"
        type="button"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-4 h-4"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
      </button>
    </div>
  );
};

// This component accesses the editor through context
const TiptapContent = ({ onChange }: { onChange: (value: string) => void }) => {
  const { editor } = useCurrentEditor();

  useEffect(() => {
    if (!editor) return;

    // Subscribe to changes
    const handleUpdate = () => {
      onChange(editor.getHTML());
    };

    editor.on('update', handleUpdate);
    return () => {
      editor.off('update', handleUpdate);
    };
  }, [editor, onChange]);

  return null; // This component just handles the events
};

export function TiptapEditor({ value, onChange, className }: TiptapEditorProps) {
  // Define extensions
  const extensions = [StarterKit];

  return (
    <div className={`tiptap-editor-wrapper ${className || ''}`}>
      <style jsx global>{`
        /* List styling for the editor */
        .tiptap-content ul {
          list-style-type: disc !important;
          padding-left: 1.5rem !important;
          margin: 0.5rem 0 !important;
        }
        .tiptap-content ol {
          list-style-type: decimal !important;
          padding-left: 1.5rem !important;
          margin: 0.5rem 0 !important;
        }
        .tiptap-content li {
          margin-bottom: 0.25rem !important;
          display: list-item !important;
        }
        .tiptap-content li p {
          margin: 0 !important;
          display: inline !important;
        }
        .tiptap-content blockquote {
          border-left: 3px solid #e2e8f0 !important;
          padding-left: 1rem !important;
          margin-left: 0 !important;
          margin-right: 0 !important;
          font-style: italic !important;
        }
        .tiptap-content h2 {
          font-size: 1.5em !important;
          font-weight: bold !important;
          margin-top: 1rem !important;
          margin-bottom: 0.5rem !important;
        }
        .tiptap-content p {
          margin-bottom: 0.5rem !important;
        }

        /* Global list styling to ensure lists display properly everywhere */
        .prose ul {
          list-style-type: disc !important;
          padding-left: 1.5rem !important;
        }
        .prose ol {
          list-style-type: decimal !important;
          padding-left: 1.5rem !important;
        }
        .prose li {
          display: list-item !important;
        }
      `}</style>
      <EditorProvider
        extensions={extensions}
        content={value}
        immediatelyRender={false}
        editorProps={{
          attributes: {
            class:
              'tiptap-content prose prose-sm sm:prose dark:prose-invert focus:outline-none w-full max-w-none p-4 h-full min-h-[150px]',
          },
        }}
        slotBefore={<TiptapToolbar />}
      >
        <TiptapContent onChange={onChange} />
      </EditorProvider>
    </div>
  );
}
