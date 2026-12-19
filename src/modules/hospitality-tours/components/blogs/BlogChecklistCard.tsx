import { FiCheck } from 'react-icons/fi';

export interface BlogChecklistItem {
    id: string;
    label: string;
    done: boolean;
}

interface BlogChecklistCardProps {
    items: BlogChecklistItem[];
}

export default function BlogChecklistCard({ items }: BlogChecklistCardProps) {
    return (
        <div className="bg-white border border-[#E4E4E7] rounded-2xl p-5 shadow-2xs space-y-3.5">
            <h3 className="text-sm font-bold text-[#002E62]">Story checklist</h3>

            <ul className="space-y-2.5">
                {items.map((item) => (
                    <li
                        key={item.id}
                        className={`flex items-center gap-2.5 text-xs font-medium ${
                            item.done ? 'text-[#091E42]' : 'text-[#64748B]'
                        }`}
                    >
                        <span
                            className={`h-4 w-4 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                                item.done
                                    ? 'bg-[#DCFCE7] text-[#16A34A]'
                                    : 'bg-slate-100 border border-slate-200 text-transparent'
                            }`}
                        >
                            <FiCheck className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                        <span>{item.label}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
