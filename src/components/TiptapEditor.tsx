import { EditorProvider, useCurrentEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';

import { createElement, useEffect, useRef } from 'react';

import { useTranslation } from '@/hooks/useTranslation';

interface TiptapEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

// The toolbar component that uses the editor from context
const TiptapToolbar = () => {
  const { editor } = useCurrentEditor();
  const { t } = useTranslation();

  if (!editor) {
    return null;
  }

  return (
    <div
      role="toolbar"
      aria-label={t('common.editor.toolbar')}
      className="tiptap-toolbar flex flex-wrap gap-1 border-b border-slate-200 bg-slate-50/80 p-1 dark:border-slate-600 dark:bg-slate-800/50"
    >
      <button
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={`flex h-10 w-10 items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-700 ${
          editor.isActive('bold') ? 'bg-slate-200 dark:bg-slate-600' : ''
        }`}
        aria-label={t('common.editor.bold')}
        title={t('common.editor.bold')}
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
        className={`flex h-10 w-10 items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-700 ${
          editor.isActive('italic') ? 'bg-slate-200 dark:bg-slate-600' : ''
        }`}
        aria-label={t('common.editor.italic')}
        title={t('common.editor.italic')}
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
        className={`flex h-10 w-10 items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-700 ${
          editor.isActive('heading', { level: 2 }) ? 'bg-slate-200 dark:bg-slate-600' : ''
        }`}
        aria-label={t('common.editor.heading')}
        title={t('common.editor.heading')}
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
        className={`flex h-10 w-10 items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-700 ${
          editor.isActive('bulletList') ? 'bg-slate-200 dark:bg-slate-600' : ''
        }`}
        aria-label={t('common.editor.bulletList')}
        title={t('common.editor.bulletList')}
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
        className={`flex h-10 w-10 items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-700 ${
          editor.isActive('orderedList') ? 'bg-slate-200 dark:bg-slate-600' : ''
        }`}
        aria-label={t('common.editor.orderedList')}
        title={t('common.editor.orderedList')}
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
        className={`flex h-10 w-10 items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-700 ${
          editor.isActive('blockquote') ? 'bg-slate-200 dark:bg-slate-600' : ''
        }`}
        aria-label={t('common.editor.quote')}
        title={t('common.editor.quote')}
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
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!editor) return;

    const handleUpdate = () => {
      onChangeRef.current(editor.getHTML());
    };

    editor.on('update', handleUpdate);
    return () => {
      editor.off('update', handleUpdate);
    };
  }, [editor]);

  return null; // This component just handles the events
};

const tiptapExtensions = [StarterKit];

const tiptapEditorProps = {
  attributes: {
    class:
      'tiptap-content prose prose-sm sm:prose dark:prose-invert focus:outline-none w-full max-w-none p-4 h-full min-h-[150px]',
  },
};

export function TiptapEditor({ value, onChange, className }: TiptapEditorProps) {
  return (
    <div className={`tiptap-editor-wrapper ${className || ''}`}>
      <EditorProvider
        extensions={tiptapExtensions}
        content={value}
        immediatelyRender={false}
        editorProps={tiptapEditorProps}
        slotBefore={createElement(TiptapToolbar)}
      >
        <TiptapContent onChange={onChange} />
      </EditorProvider>
    </div>
  );
}
