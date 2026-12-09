import { useState, useRef, useEffect } from 'react';
import Label from './Label';

interface SelectOption {
    label: string;
    value: string;
}

interface SelectProps {
    title?: string;
    containerClassName?: string;
    className?: string;
    placeholder?: string;
    options?: SelectOption[];
    value?: string;
    onChange?: (value: string) => void;
    required?: boolean;
    disabled?: boolean;
    searchable?: boolean;
    searchPlaceholder?: string;
    id?: string;
    name?: string;
}

export default function Select({
    title,
    containerClassName = '',
    className = '',
    placeholder = 'Select an option',
    options = [],
    value,
    onChange,
    required,
    disabled,
    searchable = false,
    searchPlaceholder = 'Search...',
    id,
    name,
}: SelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedOption, setSelectedOption] = useState<SelectOption | null>(
        value ? options.find((opt) => opt.value === value) || null : null,
    );
    const selectRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                setSearchQuery('');
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (value) {
            const option = options.find((opt) => opt.value === value);
            setSelectedOption(option || null);
        } else {
            setSelectedOption(null);
        }
    }, [value, options]);

    const filteredOptions = searchable && searchQuery.trim()
        ? options.filter((opt) => opt.label.toLowerCase().includes(searchQuery.trim().toLowerCase()))
        : options;

    const handleSelect = (option: SelectOption) => {
        setSelectedOption(option);
        setIsOpen(false);
        setSearchQuery('');
        onChange?.(option.value);
    };

    const toggleDropdown = () => {
        if (!disabled) {
            setIsOpen((prev) => {
                if (prev) setSearchQuery('');
                return !prev;
            });
        }
    };
    return (
        <div className={containerClassName}>
            {title && (
                <Label htmlFor={id} required={required}>
                    {title}
                </Label>
            )}
            <div className="relative" ref={selectRef}>
                {/* Hidden input for form submission */}
                <input type="hidden" name={name} value={selectedOption?.value || ''} />

                {/* Custom select trigger */}
                <button
                    type="button"
                    onClick={toggleDropdown}
                    disabled={disabled}
                    className={`w-full px-4 py-3 border border-[#E0DEF7] rounded-lg focus:ring-2 focus:ring-[#002E62]/70 focus:border-transparent outline-none transition-colors bg-[#F7F7FD] focus:bg-white text-[14px] flex items-center justify-between ${
                        disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                    } ${className}`}
                >
                    <span
                        className={`flex-1 text-left truncate ${selectedOption ? 'text-[#1a1a1a]' : 'text-[#52525B]'}`}
                    >
                        {selectedOption?.label || placeholder}
                    </span>
                    <svg
                        className={`h-4 w-4 text-[#64748B] transition-transform duration-200 shrink-0 ml-2 ${
                            isOpen ? 'rotate-180' : ''
                        }`}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
                    </svg>
                </button>

                {/* Dropdown options */}
                {isOpen && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#E0DEF7] rounded-lg shadow-lg z-50 max-h-60 overflow-y-auto">
                        {searchable && (
                            <div className="sticky top-0 bg-white p-2 border-b border-[#F1F5F9] z-10">
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder={searchPlaceholder}
                                    onClick={(e) => e.stopPropagation()}
                                    className="w-full px-3 py-2 text-[13px] border border-[#E0DEF7] rounded-md bg-[#F7F7FD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#002E62]/40"
                                    autoFocus
                                />
                            </div>
                        )}
                        {filteredOptions.map((option) => (
                            <div
                                key={option.value}
                                onClick={() => handleSelect(option)}
                                className={`w-full px-4 py-3 cursor-pointer text-left text-[14px] hover:bg-[#F7F7FD] focus:bg-[#F7F7FD] focus:outline-none transition-colors border-b border-[#F1F5F9] last:border-b-0 flex items-center justify-start ${
                                    selectedOption?.value === option.value
                                        ? 'bg-[#F7F7FD] font-semibold text-[#002E62]'
                                        : 'text-[#374151]'
                                }`}
                            >
                                <span className="text-left truncate">{option.label}</span>
                            </div>
                        ))}
                        {filteredOptions.length === 0 && (
                            <div className="px-4 py-3 text-left text-[14px] text-[#64748B]">
                                {searchable && searchQuery.trim() ? 'No matching options' : 'No options available'}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
