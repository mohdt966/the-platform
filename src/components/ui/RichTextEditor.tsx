import { useEditor, EditorContent } from '@tiptap/react'
import { BubbleMenu } from '@tiptap/react/menus'
import StarterKit from '@tiptap/starter-kit'
import TaskList from '@tiptap/extension-task-list'
import TaskItem from '@tiptap/extension-task-item'
import Highlight from '@tiptap/extension-highlight'
import { useEffect, useState } from 'react'
import { Bold, Italic, Strikethrough, List, ListTodo, Ban } from 'lucide-react'

// `color` is the (low-opacity) highlight actually applied to the text so it
// stays subtle on screen and doesn't print dark. `swatch` is an opaque preview
// shown in the dark bubble menu so the picker stays readable.
const HIGHLIGHT_COLORS = [
  { label: 'Rot', color: 'rgba(239, 68, 68, 0.28)', swatch: '#ef4444' },
  { label: 'Gelb', color: 'rgba(234, 179, 8, 0.28)', swatch: '#eab308' },
  { label: 'Orange', color: 'rgba(249, 115, 22, 0.28)', swatch: '#f97316' },
  { label: 'Grün', color: 'rgba(34, 197, 94, 0.28)', swatch: '#22c55e' },
];

interface RichTextEditorProps {
  content: string;
  onChange?: (content: string) => void;
  editable?: boolean;
}

const CLINICAL_SHORTCUTS = [
  { label: '☐', isCheckbox: true, title: 'Ankreuzbares Kästchen' },
  { label: '↑', text: '↑', title: 'Erhöht' },
  { label: '↓', text: '↓', title: 'Vermindert' },
  { label: '→', text: '→', title: 'Führt zu' },
  { label: 'Ø', text: 'Ø', title: 'Keine' },
  { label: '✗', text: '✗', title: 'Abgebrochen' },
  { label: '✓', text: '✓', title: 'Erledigt' },
  { label: 'Dx', text: 'Dx: ', title: 'Diagnose' },
  { label: 'Hx', text: 'Hx: ', title: 'Anamnese' },
  { label: 'Tx', text: 'Tx: ', title: 'Therapie' },
];

export function RichTextEditor({ content, onChange, editable = true }: RichTextEditorProps) {
  const [isFocused, setIsFocused] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      Highlight.configure({ multicolor: true }),
    ],
    content,
    editable,
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },
    onFocus: () => setIsFocused(true),
    onBlur: () => {
      // Small delay to allow button clicks on the symbol bar to register
      setTimeout(() => setIsFocused(false), 150);
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm text-xs leading-tight prose-gray max-w-none focus:outline-none min-h-[60px] pb-6 prose-p:my-0.5 prose-ul:my-0.5 prose-li:my-0',
      },
    },
  });

  useEffect(() => {
    if (editor && content !== editor.getHTML() && !editor.isFocused) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  if (!editor) {
    return null;
  }

  const insertContent = (text: string) => {
    editor.chain().focus().insertContent(text).run();
  };

  return (
    <div className="w-full flex flex-col group/editor">
      {/* Main Editor Content */}
      <EditorContent editor={editor} className="flex-1" />

      {/* Bubble Menu (Floating formatter on text selection) */}
      {editor && (
        <BubbleMenu editor={editor} className="flex bg-gray-900 shadow-lg rounded-lg overflow-hidden border border-gray-800">
          <button
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={`p-2 text-gray-300 hover:text-white hover:bg-gray-800 transition-colors ${editor.isActive('bold') ? 'bg-gray-800 text-white' : ''}`}
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={`p-2 text-gray-300 hover:text-white hover:bg-gray-800 transition-colors ${editor.isActive('italic') ? 'bg-gray-800 text-white' : ''}`}
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            onClick={() => editor.chain().focus().toggleStrike().run()}
            className={`p-2 text-gray-300 hover:text-white hover:bg-gray-800 transition-colors ${editor.isActive('strike') ? 'bg-gray-800 text-white' : ''}`}
          >
            <Strikethrough className="w-4 h-4" />
          </button>
          <div className="w-px bg-gray-700 my-1 mx-1"></div>
          <button
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={`p-2 text-gray-300 hover:text-white hover:bg-gray-800 transition-colors ${editor.isActive('bulletList') ? 'bg-gray-800 text-white' : ''}`}
          >
            <List className="w-4 h-4" />
          </button>
          <button
            onClick={() => editor.chain().focus().toggleTaskList().run()}
            className={`p-2 text-gray-300 hover:text-white hover:bg-gray-800 transition-colors ${editor.isActive('taskList') ? 'bg-gray-800 text-white' : ''}`}
          >
            <ListTodo className="w-4 h-4" />
          </button>
          <div className="w-px bg-gray-700 my-1 mx-1"></div>
          {/* Highlight color swatches */}
          {HIGHLIGHT_COLORS.map((hl) => (
            <button
              key={hl.color}
              title={`Markieren: ${hl.label}`}
              onClick={() => editor.chain().focus().toggleHighlight({ color: hl.color }).run()}
              className="p-1.5 flex items-center justify-center hover:bg-gray-800 transition-colors"
            >
              <span
                className={`w-4 h-4 rounded-full border ${
                  editor.isActive('highlight', { color: hl.color })
                    ? 'border-white ring-1 ring-white'
                    : 'border-gray-600'
                }`}
                style={{ backgroundColor: hl.swatch }}
              />
            </button>
          ))}
          <button
            title="Markierung entfernen"
            onClick={() => editor.chain().focus().unsetHighlight().run()}
            className="p-2 text-gray-300 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <Ban className="w-4 h-4" />
          </button>
        </BubbleMenu>
      )}

      {/* Clinical Symbol Quick Bar */}
      <div 
        className={`flex items-center gap-0.5 flex-wrap border-t border-gray-100 pt-1.5 mt-1.5 transition-all duration-200 ${
          isFocused ? 'opacity-100' : 'opacity-0 pointer-events-none hidden'
        }`}
      >
        {CLINICAL_SHORTCUTS.map((shortcut) => (
          <button
            key={shortcut.label}
            title={shortcut.title}
            onMouseDown={(e) => {
              e.preventDefault();
              if (shortcut.isCheckbox) {
                editor.chain().focus().toggleTaskList().run();
              } else if (shortcut.text) {
                insertContent(shortcut.text);
              }
            }}
            className="px-1.5 h-6 min-w-[24px] flex items-center justify-center text-[12px] font-medium text-gray-600 hover:text-primary hover:bg-primary/10 rounded transition-colors"
          >
            {shortcut.label}
          </button>
        ))}
      </div>
    </div>
  );
}
