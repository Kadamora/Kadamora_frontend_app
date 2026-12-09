import { useState, type ReactNode } from 'react';
import {
    FiFileText,
    FiGitPullRequest,
    FiMessageSquare,
    FiTag,
    FiThumbsUp,
} from 'react-icons/fi';
import Toggle from '@shared/components/Forms/Toggle';

interface NotificationPreferenceItem {
    key: string;
    icon: ReactNode;
    title: string;
    description: string;
}

const NOTIFICATION_ITEMS: NotificationPreferenceItem[] = [
    {
        key: 'incoming',
        icon: <FiGitPullRequest className="h-4 w-4 text-[#16A34A]" />,
        title: 'Incoming Request',
        description:
            'Get notified whenever a visitor makes a new booking or request on any of your listings.',
    },
    {
        key: 'payment',
        icon: <FiTag className="h-4 w-4 text-[#16A34A]" />,
        title: 'Payment Received',
        description:
            'Get notified when a payment for a booking is confirmed and added to your wallet.',
    },
    {
        key: 'comment',
        icon: <FiMessageSquare className="h-4 w-4 text-[#16A34A]" />,
        title: 'Post Comment (Timeline)',
        description:
            'Get notified when someone comments on a post you shared on the timeline.',
    },
    {
        key: 'reaction',
        icon: <FiThumbsUp className="h-4 w-4 text-[#16A34A]" />,
        title: 'Post Reaction (Timeline)',
        description:
            'Get notified when someone likes or reacts to your timeline posts.',
    },
    {
        key: 'ticket',
        icon: <FiFileText className="h-4 w-4 text-[#16A34A]" />,
        title: 'Ticket Raise (Support)',
        description:
            'Get notified when there is a new reply or status update on your support tickets.',
    },
];

export default function NotificationsTabView() {
    const [preferences, setPreferences] = useState<Record<string, boolean>>({
        incoming: false,
        payment: false,
        comment: false,
        reaction: false,
        ticket: false,
    });

    const handleToggleChange = (key: string, checked: boolean) => {
        setPreferences((prev) => ({ ...prev, [key]: checked }));
    };

    return (
        <div className="bg-white border border-[#E4E4E7] rounded-2xl p-5 sm:p-6 shadow-2xs animate-fade-in">
            <div className="bg-white border border-[#F1F5F9] rounded-xl px-5 sm:px-6 divide-y divide-[#F1F5F9]">
                {NOTIFICATION_ITEMS.map((item) => {
                    const isEnabled = Boolean(preferences[item.key]);
                    return (
                        <div
                            key={item.key}
                            className="py-5 flex items-center justify-between gap-6"
                        >
                            <div className="flex items-start gap-4 min-w-0">
                                <div className="w-9 h-9 rounded-full bg-[#DCFCE7]/70 flex items-center justify-center shrink-0 mt-0.5">
                                    {item.icon}
                                </div>
                                <div className="space-y-0.5 min-w-0">
                                    <h4 className="text-sm font-bold text-[#002E62]">
                                        {item.title}
                                    </h4>
                                    <p className="text-xs text-[#71717A] leading-relaxed">
                                        {item.description}
                                    </p>
                                </div>
                            </div>

                            <Toggle
                                checked={isEnabled}
                                onChange={(next) => handleToggleChange(item.key, next)}
                                size="sm"
                                activeColor="bg-[#16A34A]"
                                inactiveColor="bg-[#9CA3AF]"
                                ariaLabel={`Toggle ${item.title} notifications`}
                            />
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
