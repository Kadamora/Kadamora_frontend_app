import { useMemo, useState } from 'react';
import { FiPlus, FiSearch } from 'react-icons/fi';
// import { FiUser } from 'react-icons/fi';
import Input from '@shared/components/Forms/Input';
import WelcomeBanner from '@shared/components/Dashboard/WelcomeBanner';
import ErrorState from '@shared/components/Feedback/ErrorState';
import Pagination from '@shared/components/Pagination/Pagination';
import { useDebounce } from '@shared/hooks/useDebounce';
import {
    useGetTimelineFeedQuery,
    useGetTimelineModulesQuery,
} from '../../api/timeline.api';
import { extractApiErrorMessage } from '../../utils/businessValidation';
import HTButton from '../HTButton';
import HTEmptyState from '../HTEmptyState';
import HTFilterTabs from '../HTFilterTabs';
import HTTimelineFeedCard from './HTTimelineFeedCard';
import HTTimelineFeedSkeleton from './HTTimelineFeedSkeleton';
import HTNewPostModal from './HTNewPostModal';

export interface HTTimelineFeedViewProps {
    onSelectPost: (postId: string) => void;
    title?: string;
    subtitle?: string;
    hideBanner?: boolean;
    allowCreate?: boolean;
    limit?: number;
}

export default function HTTimelineFeedView({
    onSelectPost,
    title = 'Explorer Timeline',
    subtitle = '',
    hideBanner = false,
    allowCreate = true,
    limit = 12,
}: HTTimelineFeedViewProps) {
    const [selectedModule, setSelectedModule] = useState<string>('all');
    // const [onlyMine, setOnlyMine] = useState<boolean>(false);
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [page, setPage] = useState<number>(1);
    const [isNewPostModalOpen, setIsNewPostModalOpen] = useState(false);

    const debouncedSearch = useDebounce(searchTerm.trim(), 400);
    const effectiveSearch = debouncedSearch.length >= 2 ? debouncedSearch : undefined;
    const isSearchTooShort = searchTerm.trim().length === 1;

    // Fetch live module filter tabs from GET /api/v1/hospitality/timeline/modules
    const { data: modulesResponse } = useGetTimelineModulesQuery();

    const filterTabs = useMemo(() => {
        const apiModules = modulesResponse?.data ?? [];
        return [
            { key: 'all', label: 'All' },
            ...apiModules.map((mod) => ({
                key: mod.value,
                label: mod.label,
            })),
        ];
    }, [modulesResponse?.data]);

    // Fetch live paginated timeline feed from GET /api/v1/hospitality/timeline
    const {
        data: feedResponse,
        isLoading,
        isFetching,
        isError,
        error,
        refetch,
    } = useGetTimelineFeedQuery({
        module: selectedModule === 'all' ? undefined : selectedModule,
        search: effectiveSearch,
        // mine: onlyMine ? true : undefined,
        page,
        limit,
    });

    const posts = feedResponse?.data ?? [];
    const pagination = feedResponse?.pagination;

    const handleModuleChange = (nextModule: string) => {
        setSelectedModule(nextModule);
        setPage(1);
    };

    // const handleToggleMine = () => {
    //     setOnlyMine((prev) => !prev);
    //     setPage(1);
    // };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(e.target.value);
        setPage(1);
    };

    const hasActiveFilter = Boolean(effectiveSearch || selectedModule !== 'all');

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-fade-in">
            {!hideBanner && <WelcomeBanner title={title} subtitle={subtitle} />}

            {/* Top Toolbar: Dynamic Module Chips, Search, and Make a Post CTA */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 flex-wrap">
                    <HTFilterTabs
                        tabs={filterTabs}
                        activeTab={selectedModule}
                        onTabChange={handleModuleChange}
                    />

                    {/* Temporarily disabled — uncomment when "My Posts" filter is ready
                    <button
                        type="button"
                        onClick={handleToggleMine}
                        aria-pressed={onlyMine}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                            onlyMine
                                ? 'bg-[#002E62] text-white border-[#002E62]'
                                : 'bg-white text-[#52525B] border-[#E4E4E7] hover:border-[#002E62]/40 hover:text-[#002E62]'
                        }`}
                    >
                        <FiUser className="h-3.5 w-3.5" />
                        <span>My Posts</span>
                    </button>
                    */}
                </div>

                {/* Right: Search & Make a Post CTA */}
                <div className="flex items-center gap-3 w-full lg:w-auto">
                    <div className="flex-1 lg:w-64">
                        <Input
                            placeholder="Search posts..."
                            value={searchTerm}
                            onChange={handleSearchChange}
                            maxLength={100}
                            leftIcon={<FiSearch className="h-4 w-4 text-slate-400" />}
                            className="!py-2.5 !text-xs sm:!text-sm !border-[#E4E4E7] bg-white rounded-lg"
                        />
                        {isSearchTooShort && (
                            <p className="text-[11px] text-slate-400 mt-1">
                                Type at least 2 characters to search
                            </p>
                        )}
                    </div>

                    {allowCreate && (
                        <HTButton
                            variant="primary"
                            size="md"
                            icon={<FiPlus className="h-4 w-4" />}
                            onClick={() => setIsNewPostModalOpen(true)}
                            className="whitespace-nowrap"
                        >
                            Make a Post
                        </HTButton>
                    )}
                </div>
            </div>

            {/* Feed Body — keyed on selectedModule so switching tabs plays smooth fade-in */}
            <div key={selectedModule} className="animate-fade-in">
                {isLoading ? (
                    <HTTimelineFeedSkeleton count={6} />
                ) : isError ? (
                    <ErrorState
                        title="Unable to load timeline"
                        message={extractApiErrorMessage(
                            error,
                            'Failed to retrieve timeline posts. Please try again.',
                        )}
                        onRetry={refetch}
                    />
                ) : posts.length === 0 ? (
                    <div className="bg-white border border-[#BED3EB] rounded-2xl">
                        <HTEmptyState
                            title={
                                hasActiveFilter
                                    ? 'No matching timeline posts'
                                    : 'No timeline posts yet'
                            }
                            description={
                                hasActiveFilter
                                    ? 'Try adjusting your search keywords or selecting another category tab.'
                                    : 'Share festival highlights, destination moments, and tour stories with the Kadamora community.'
                            }
                            action={
                                hasActiveFilter ? (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedModule('all');
                                            setSearchTerm('');
                                            setPage(1);
                                        }}
                                        className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs sm:text-sm font-semibold text-[#002E62] hover:bg-slate-50 transition-colors cursor-pointer"
                                    >
                                        Reset Filters
                                    </button>
                                ) : allowCreate ? (
                                    <HTButton
                                        variant="primary"
                                        size="md"
                                        icon={<FiPlus className="h-4 w-4" />}
                                        onClick={() => setIsNewPostModalOpen(true)}
                                    >
                                        Make a Post
                                    </HTButton>
                                ) : undefined
                            }
                        />
                    </div>
                ) : (
                    <>
                        <div
                            className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-1 transition-opacity ${
                                isFetching ? 'opacity-70' : 'opacity-100'
                            }`}
                        >
                            {posts.map((post) => (
                                <HTTimelineFeedCard
                                    key={post.id}
                                    post={post}
                                    onClick={() => onSelectPost(post.id)}
                                />
                            ))}
                        </div>

                        {pagination && pagination.totalPages > 1 && (
                            <Pagination
                                page={pagination.page}
                                totalPages={pagination.totalPages}
                                total={pagination.total}
                                onPageChange={(nextPage) => {
                                    setPage(nextPage);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                isLoading={isFetching}
                            />
                        )}
                    </>
                )}
            </div>

            {/* New Post Modal */}
            {allowCreate && (
                <HTNewPostModal
                    isOpen={isNewPostModalOpen}
                    onClose={() => setIsNewPostModalOpen(false)}
                    onPostCreated={() => {
                        setPage(1);
                    }}
                />
            )}
        </div>
    );
}
