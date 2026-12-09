import { useEffect, useRef, useState } from 'react';
import {
    FiList,
    FiAlignLeft,
    FiAlignCenter,
    FiAlignRight,
} from 'react-icons/fi';
import { ListOrdered } from 'lucide-react';
import Label from './Label';

export interface RichTextEditorProps {
    label?: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    rows?: number;
    required?: boolean;
    error?: string;
}

const HEADING_OPTIONS = [
    { label: 'Normal', tag: 'P' },
    { label: 'H1', tag: 'H1' },
    { label: 'H2', tag: 'H2' },
    { label: 'H3', tag: 'H3' },
] as const;

export default function RichTextEditor({
    label,
    value,
    onChange,
    placeholder = 'Enter Message Here',
    rows = 4,
    required = false,
    error,
}: RichTextEditorProps) {
    const editorRef = useRef<HTMLDivElement>(null);
    const [activeHeadingIdx, setActiveHeadingIdx] = useState(0);

    // Keep DOM synchronized only when external value resets or diverges from current HTML
    useEffect(() => {
        const el = editorRef.current;
        if (!el) return;
        if (el.innerHTML !== value) {
            el.innerHTML = value;
        }
    }, [value]);

    const emitHtml = () => {
        const el = editorRef.current;
        if (!el) return;
        const html = el.innerHTML;
        const plain = (el.textContent ?? '').trim();
        onChange(plain.length === 0 ? '' : html);
    };

    const runCommand = (command: string, commandValue?: string) => {
        const el = editorRef.current;
        if (!el) return;
        el.focus();
        document.execCommand(command, false, commandValue);
        emitHtml();
    };

    const cycleHeading = () => {
        const nextIdx = (activeHeadingIdx + 1) % HEADING_OPTIONS.length;
        setActiveHeadingIdx(nextIdx);
        runCommand('formatBlock', HEADING_OPTIONS[nextIdx].tag);
    };

    const minHeightPx = Math.max(96, rows * 26);

    return (
        <div className="space-y-1.5 w-full">
            {label && <Label required={required}>{label}</Label>}

            <div
                className={`border rounded-xl overflow-hidden bg-[#F8FAFC] transition-colors ${
                    error ? 'border-red-400' : 'border-[#E4E4E7] focus-within:border-[#002E62]'
                }`}
            >
                {/* Formatting Toolbar */}
                <div className="border-b border-[#E4E4E7] bg-white px-3 py-2 flex items-center gap-2.5 overflow-x-auto text-slate-600">
                    <button
                        type="button"
                        onMouseDown={(e) => {
                            e.preventDefault();
                            runCommand('bold');
                        }}
                        className="px-1.5 py-1 hover:bg-slate-100 rounded font-serif font-extrabold text-sm text-[#002E62] transition-colors cursor-pointer"
                        title="Bold"
                    >
                        B
                    </button>
                    <button
                        type="button"
                        onMouseDown={(e) => {
                            e.preventDefault();
                            runCommand('italic');
                        }}
                        className="px-1.5 py-1 hover:bg-slate-100 rounded italic font-serif text-sm text-[#002E62] transition-colors cursor-pointer"
                        title="Italic"
                    >
                        I
                    </button>
                    <button
                        type="button"
                        onMouseDown={(e) => {
                            e.preventDefault();
                            runCommand('underline');
                        }}
                        className="px-1.5 py-1 hover:bg-slate-100 rounded underline font-serif text-sm text-[#002E62] transition-colors cursor-pointer"
                        title="Underline"
                    >
                        U
                    </button>

                    <div className="w-px h-5 bg-slate-200" />

                    <button
                        type="button"
                        onMouseDown={(e) => {
                            e.preventDefault();
                            cycleHeading();
                        }}
                        className="px-1.5 py-1 hover:bg-slate-100 rounded font-sans text-xs font-semibold text-[#002E62] transition-colors cursor-pointer min-w-[34px]"
                        title="Cycle Heading (Normal / H1 / H2 / H3)"
                    >
                        {activeHeadingIdx === 0 ? 'Aa' : HEADING_OPTIONS[activeHeadingIdx].label}
                    </button>

                    <div className="w-px h-5 bg-slate-200" />

                    <button
                        type="button"
                        onMouseDown={(e) => {
                            e.preventDefault();
                            runCommand('insertUnorderedList');
                        }}
                        className="p-1 hover:bg-slate-100 rounded text-slate-600 hover:text-[#002E62] transition-colors cursor-pointer"
                        title="Bullet List"
                    >
                        <FiList className="h-4 w-4" />
                    </button>

                    <button
                        type="button"
                        onMouseDown={(e) => {
                            e.preventDefault();
                            runCommand('insertOrderedList');
                        }}
                        className="p-1 hover:bg-slate-100 rounded text-slate-600 hover:text-[#002E62] transition-colors cursor-pointer"
                        title="Numbered List"
                    >
                        <ListOrdered className="h-4 w-4" />
                    </button>

                    <div className="w-px h-5 bg-slate-200" />

                    <button
                        type="button"
                        onMouseDown={(e) => {
                            e.preventDefault();
                            runCommand('justifyLeft');
                        }}
                        className="p-1 hover:bg-slate-100 rounded text-slate-600 hover:text-[#002E62] transition-colors cursor-pointer"
                        title="Align Left"
                    >
                        <FiAlignLeft className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onMouseDown={(e) => {
                            e.preventDefault();
                            runCommand('justifyCenter');
                        }}
                        className="p-1 hover:bg-slate-100 rounded text-slate-600 hover:text-[#002E62] transition-colors cursor-pointer"
                        title="Align Center"
                    >
                        <FiAlignCenter className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onMouseDown={(e) => {
                            e.preventDefault();
                            runCommand('justifyRight');
                        }}
                        className="p-1 hover:bg-slate-100 rounded text-slate-600 hover:text-[#002E62] transition-colors cursor-pointer"
                        title="Align Right"
                    >
                        <FiAlignRight className="h-4 w-4" />
                    </button>
                </div>

                {/* Editable Rich Text Surface */}
                <div className="relative">
                    {!value && (
                        <span className="pointer-events-none absolute top-3.5 left-4 text-xs sm:text-sm text-slate-400">
                            {placeholder}
                        </span>
                    )}
                    <div
                        ref={editorRef}
                        contentEditable
                        suppressContentEditableWarning
                        onInput={emitHtml}
                        onBlur={emitHtml}
                        style={{ minHeight: `${minHeightPx}px` }}
                        className="w-full p-4 bg-[#F8FAFC] focus:bg-white text-slate-800 text-xs sm:text-sm outline-none leading-relaxed [&_h1]:text-xl [&_h1]:font-bold [&_h2]:text-lg [&_h2]:font-bold [&_h3]:text-base [&_h3]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
                        role="textbox"
                        aria-multiline="true"
                        aria-label={label || 'Rich text content'}
                    />
                </div>
            </div>

            {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
        </div>
    );
}
