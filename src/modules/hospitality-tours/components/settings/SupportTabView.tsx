import { useMemo, useState } from 'react';
import {
    FiCheckCircle,
    FiChevronDown,
    FiClock,
    FiExternalLink,
    FiEye,
    FiInfo,
    FiSearch,
} from 'react-icons/fi';
import StatCard from '@shared/components/Cards/StatCard';
import Table, { type Column } from '@shared/components/Table/Table';
import { showSuccessToast } from '@shared/components/Toast/Toast';
import { useAppSelector } from '@store/hooks';
import HTEmptyState from '../HTEmptyState';
import HTTicketDetailView from './HTTicketDetailView';
import CreateSupportTicketModal, {
    type CreateSupportTicketInput,
    type SupportTicketPriority,
} from './CreateSupportTicketModal';

interface SupportTicket {
    id: string;
    title: string;
    user: string;
    createdDate: string;
    status: 'Open' | 'In progress' | 'Closed';
    priority?: SupportTicketPriority;
    description?: string;
    attachmentUrls?: string[];
}

export interface SupportTabViewProps {
    isCreateModalOpen?: boolean;
    onCloseCreateModal?: () => void;
}

const INITIAL_TICKETS: SupportTicket[] = [
    {
        id: '#ticket-001',
        title: 'Payout not received after withdrawal',
        user: 'Charles John',
        createdDate: '14 Jun, 2025',
        status: 'Open',
        priority: 'High',
        description: 'Withdrawal initiated 48 hours ago has not reflected in the settlement bank account.',
    },
    {
        id: '#ticket-002',
        title: 'Guest charged twice for one booking',
        user: 'Felix Ayobami',
        createdDate: '30 Jun, 2025',
        status: 'In progress',
        priority: 'High',
        description: 'A guest reported duplicate card debits on booking TXN-00123-4567.',
    },
    {
        id: '#ticket-003',
        title: 'Cannot upload gallery images',
        user: 'Alice Marie',
        createdDate: '28 May, 2025',
        status: 'In progress',
        priority: 'Medium',
        description: 'Gallery photo uploads time out when adding more than 15 high-res images.',
    },
    {
        id: '#ticket-004',
        title: 'Guest unable to check in with a valid ticket',
        user: 'Robert James',
        createdDate: '20 May, 2025',
        status: 'Open',
        priority: 'High',
        description: '4-digit ticket code check-in returned an error for a confirmed Ojude Oba pass.',
    },
    {
        id: '#ticket-005',
        title: 'Request to add a new ticket tier',
        user: 'Sophia Grace',
        createdDate: '26 Apr, 2025',
        status: 'Open',
        priority: 'Low',
        description: 'Need guidance on adding a group table tier to an active festival listing.',
    },
    {
        id: '#ticket-006',
        title: 'Question about service fees',
        user: 'Michael Andrew',
        createdDate: '12 Apr, 2025',
        status: 'Closed',
        priority: 'Medium',
        description: 'Clarification requested on commission rates for hotel room bookings.',
    },
    {
        id: '#ticket-007',
        title: 'Team member cannot log in',
        user: 'Emily Rose',
        createdDate: '05 Mar, 2025',
        status: 'Closed',
        priority: 'High',
        description: 'Invited staff member did not receive password setup link.',
    },
    {
        id: '#ticket-008',
        title: 'Feedback on the new calendar view',
        user: 'David Thomas',
        createdDate: '22 Mar, 2025',
        status: 'Open',
        priority: 'Low',
        description: 'Suggestion to highlight check-in times directly in the month grid.',
    },
];

function formatShortDate(date: Date): string {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${String(date.getDate()).padStart(2, '0')} ${months[date.getMonth()]}, ${date.getFullYear()}`;
}

export default function SupportTabView({
    isCreateModalOpen = false,
    onCloseCreateModal,
}: SupportTabViewProps) {
    const account = useAppSelector((s) => s.auth.user);
    const currentUserName =
        `${account?.firstName ?? ''} ${account?.lastName ?? ''}`.trim() || 'Charles John';

    const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);
    const [addedCount, setAddedCount] = useState(0);
    const [search, setSearch] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [viewTicket, setViewTicket] = useState<SupportTicket | null>(null);

    const filteredTickets = useMemo(() => {
        const query = search.trim().toLowerCase();
        return tickets.filter((t) => {
            const matchesSearch =
                !query ||
                t.title.toLowerCase().includes(query) ||
                t.user.toLowerCase().includes(query) ||
                t.id.toLowerCase().includes(query);
            const matchesPriority =
                priorityFilter === 'all' ||
                (t.priority ?? '').toLowerCase() === priorityFilter.toLowerCase();
            const matchesStatus =
                statusFilter === 'all' || t.status.toLowerCase() === statusFilter.toLowerCase();
            return matchesSearch && matchesPriority && matchesStatus;
        });
    }, [tickets, search, priorityFilter, statusFilter]);

    const handleCreateTicket = (input: CreateSupportTicketInput) => {
        const nextNumber = tickets.length + 1;
        const newTicket: SupportTicket = {
            id: `#ticket-${String(nextNumber).padStart(3, '0')}`,
            title: input.title,
            user: currentUserName,
            createdDate: formatShortDate(new Date()),
            status: 'Open',
            priority: input.priority,
            description: input.message,
            attachmentUrls: input.attachmentUrls,
        };

        setTickets((prev) => [newTicket, ...prev]);
        setAddedCount((prev) => prev + 1);
        showSuccessToast(
            'Support Ticket Created',
            `${newTicket.id} has been submitted to our support team.`,
        );
    };

    const hasActiveFilter = Boolean(
        search.trim() || priorityFilter !== 'all' || statusFilter !== 'all',
    );

    const columns: Column<SupportTicket>[] = [
        {
            key: 'id',
            label: 'Ticket ID',
            cellClassName: 'px-6 py-4 text-xs font-semibold text-[#52525B] whitespace-nowrap',
        },
        {
            key: 'title',
            label: 'Title',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm font-semibold text-[#1E293B]',
        },
        {
            key: 'user',
            label: 'Users',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm font-medium text-[#52525B] whitespace-nowrap',
        },
        {
            key: 'createdDate',
            label: 'Created Date',
            cellClassName: 'px-6 py-4 text-xs sm:text-sm text-[#64748B] whitespace-nowrap',
        },
        {
            key: 'status',
            label: 'Status',
            cellClassName: 'px-6 py-4 whitespace-nowrap',
            render: (val: string) => {
                const s = val.toLowerCase();
                let badgeStyle = 'bg-[#E6F0FF] text-[#0A66B2] border-[#BFDBFE]';
                if (s === 'in progress') badgeStyle = 'bg-[#FEF3C7] text-[#D97706] border-[#FDE68A]';
                if (s === 'closed') badgeStyle = 'bg-[#DCFCE7] text-[#16A34A] border-[#BBF7D0]';

                return (
                    <span
                        className={`inline-flex items-center px-3 py-1 rounded-md text-xs font-semibold border ${badgeStyle}`}
                    >
                        {val}
                    </span>
                );
            },
        },
        {
            key: 'action',
            label: 'Action',
            align: 'center',
            cellClassName: 'px-6 py-4',
            render: (_, item) => (
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        setViewTicket(item);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#002E62] hover:bg-slate-100 transition-colors cursor-pointer"
                    title="View Ticket Details"
                    aria-label={`View ${item.id}`}
                >
                    <FiEye className="h-4 w-4" />
                </button>
            ),
        },
    ];

    if (viewTicket) {
        return (
            <HTTicketDetailView
                ticketId={viewTicket.id}
                ticketTitle={viewTicket.title}
                onBack={() => setViewTicket(null)}
            />
        );
    }

    return (
        <div className="bg-white border border-[#E4E4E7] rounded-2xl p-5 sm:p-6 space-y-6 shadow-2xs animate-fade-in">
            {/* Top Stat Cards Grid (reusing shared StatCard) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCard
                    title="Total Ticket"
                    value={String(56 + addedCount)}
                    accent="blue"
                    icon={<FiExternalLink className="h-5 w-5" />}
                    variant="comfortable"
                    valueFirst
                    className="!border-[#E4E4E7] !rounded-xl !shadow-none"
                />
                <StatCard
                    title="Open Tickets"
                    value={String(12 + addedCount)}
                    accent="green"
                    icon={<FiInfo className="h-5 w-5" />}
                    variant="comfortable"
                    valueFirst
                    className="!border-[#E4E4E7] !rounded-xl !shadow-none"
                />
                <StatCard
                    title="In-progress Tickets"
                    value="02"
                    accent="amber"
                    icon={<FiClock className="h-5 w-5" />}
                    variant="comfortable"
                    valueFirst
                    className="!border-[#E4E4E7] !rounded-xl !shadow-none"
                />
                <StatCard
                    title="Closed Tickets"
                    value="20"
                    accent="pink"
                    icon={<FiCheckCircle className="h-5 w-5" />}
                    variant="comfortable"
                    valueFirst
                    className="!border-[#E4E4E7] !rounded-xl !shadow-none"
                />
            </div>

            {/* Manage Tickets Card */}
            <div className="bg-white border border-[#E4E4E7] rounded-2xl overflow-hidden">
                {/* Header & Controls */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 sm:px-6 border-b border-[#E2E8F0]">
                    <div>
                        <h3 className="text-base font-bold text-[#0F172A]">Manage Tickets</h3>
                        <p className="text-xs text-[#64748B]">View and manage all support tickets</p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
                        <div className="relative flex-1 sm:w-56">
                            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#94A3B8]" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search"
                                className="w-full pl-9 pr-4 py-1.5 text-xs sm:text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-slate-800 focus:outline-none focus:border-[#002E62]"
                            />
                        </div>

                        <div className="relative">
                            <select
                                value={priorityFilter}
                                onChange={(e) => setPriorityFilter(e.target.value)}
                                aria-label="Filter by priority"
                                className="w-full sm:w-auto appearance-none pl-3.5 pr-8 py-1.5 text-xs sm:text-sm font-medium bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] cursor-pointer focus:outline-none"
                            >
                                <option value="all">All Priority</option>
                                <option value="High">High</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                            </select>
                            <FiChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B] pointer-events-none" />
                        </div>

                        <div className="relative">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                aria-label="Filter by status"
                                className="w-full sm:w-auto appearance-none pl-3.5 pr-8 py-1.5 text-xs sm:text-sm font-medium bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] cursor-pointer focus:outline-none"
                            >
                                <option value="all">All Status</option>
                                <option value="Open">Open</option>
                                <option value="In progress">In progress</option>
                                <option value="Closed">Closed</option>
                            </select>
                            <FiChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B] pointer-events-none" />
                        </div>
                    </div>
                </div>

                {/* Tickets Table or Empty State */}
                <div key={`${priorityFilter}-${statusFilter}`} className="animate-fade-in">
                    {filteredTickets.length === 0 ? (
                        <HTEmptyState
                            title={hasActiveFilter ? 'No matching tickets' : 'No support tickets yet'}
                            description={
                                hasActiveFilter
                                    ? 'Try clearing your search or adjusting the priority and status filters.'
                                    : 'Need help with a booking or payout? Create a support ticket and our team will assist you.'
                            }
                            action={
                                hasActiveFilter ? (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearch('');
                                            setPriorityFilter('all');
                                            setStatusFilter('all');
                                        }}
                                        className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-[#002E62] hover:bg-slate-50 transition-colors cursor-pointer"
                                    >
                                        Reset Filters
                                    </button>
                                ) : undefined
                            }
                        />
                    ) : (
                        <Table
                            columns={columns}
                            data={filteredTickets}
                            onRowClick={setViewTicket}
                            showPagination={false}
                        />
                    )}
                </div>
            </div>

            {/* Create Support Ticket Modal */}
            <CreateSupportTicketModal
                isOpen={isCreateModalOpen}
                onClose={() => onCloseCreateModal?.()}
                onCreateTicket={handleCreateTicket}
            />
        </div>
    );
}
