import { useState } from 'react';
import { FiPlus } from 'react-icons/fi';
import HTButton from '../../components/HTButton';
import ProfileTabView from '../../components/settings/ProfileTabView';
import SupportTabView from '../../components/settings/SupportTabView';
import UserManagementTabView from '../../components/settings/UserManagementTabView';
import ActivityLogTabView from '../../components/settings/ActivityLogTabView';
import NotificationsTabView from '../../components/settings/NotificationsTabView';
import TransactionPinTabView from '../../components/settings/TransactionPinTabView';
import AnalyticsTabView from '../../components/settings/AnalyticsTabView';

export type SettingsTab =
    | 'profile'
    | 'support'
    | 'user-management'
    | 'notifications'
    | 'transaction-pin'
    | 'activity-log'
    | 'analytics';

const SETTINGS_TABS: Array<{ key: SettingsTab; label: string }> = [
    { key: 'profile', label: 'Profile' },
    { key: 'support', label: 'Support' },
    { key: 'user-management', label: 'User Management' },
    { key: 'notifications', label: 'Notifications' },
    { key: 'transaction-pin', label: 'Transaction PIN' },
    { key: 'activity-log', label: 'Activity Log' },
    { key: 'analytics', label: 'Analytics' },
];

export default function HTSettingsPage() {
    const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
    const [isCreateTicketOpen, setIsCreateTicketOpen] = useState(false);

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-fade-in">
            {/* Page Header + Contextual "+ New Ticket" CTA on Support Tab */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[#002E62]">Settings</h1>
                    <p className="text-sm text-[#52525B] mt-1">
                        Manage your profile, team, notifications and support.
                    </p>
                </div>

                {activeTab === 'support' && (
                    <HTButton
                        variant="primary"
                        size="md"
                        icon={<FiPlus className="h-4 w-4" />}
                        onClick={() => setIsCreateTicketOpen(true)}
                        className="self-start sm:self-auto whitespace-nowrap animate-fade-in"
                    >
                        New Ticket
                    </HTButton>
                )}
            </div>

            {/* Navigation Tabs Bar */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {SETTINGS_TABS.map((tab) => {
                    const isActive = activeTab === tab.key;
                    return (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setActiveTab(tab.key)}
                            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap border ${
                                isActive
                                    ? 'bg-[#F0F5FF] text-[#002E62] border-[#BFDBFE] shadow-2xs'
                                    : 'bg-white text-[#52525B] border-[#E2E8F0] hover:bg-slate-50 hover:text-[#002E62]'
                            }`}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Active Tab Content — keyed to trigger smooth fade transition on tab switch */}
            <div key={activeTab} className="animate-fade-in">
                {activeTab === 'profile' && <ProfileTabView />}
                {activeTab === 'support' && (
                    <SupportTabView
                        isCreateModalOpen={isCreateTicketOpen}
                        onCloseCreateModal={() => setIsCreateTicketOpen(false)}
                    />
                )}
                {activeTab === 'user-management' && <UserManagementTabView />}
                {activeTab === 'notifications' && <NotificationsTabView />}
                {activeTab === 'transaction-pin' && <TransactionPinTabView />}
                {activeTab === 'activity-log' && <ActivityLogTabView />}
                {activeTab === 'analytics' && <AnalyticsTabView />}
            </div>
        </div>
    );
}
