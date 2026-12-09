import { useMemo } from 'react';
import { useGetAccountQuery, type AccountData } from '@shared/api/auth.api';
import { useAppSelector } from '@store/hooks';

export const BUSINESS_OWNER_ROLE = 'business_owner';

export interface HospitalityBusinessRoleState {
    user: AccountData | null;
    roles: string[];
    isAuthenticated: boolean;
    hasBusinessOwnerRole: boolean;
    isCheckingRole: boolean;
    requiresBusinessOnboarding: boolean;
}

/**
 * Checks whether the currently authenticated user has the `business_owner` role
 * required to access the Hospitality & Tours dashboard and publish listings.
 */
export function useHospitalityBusinessRole(): HospitalityBusinessRoleState {
    const accessToken = useAppSelector((s) => s.auth.accessToken);
    const storedUser = useAppSelector((s) => s.auth.user);
    const isAuthenticated = Boolean(accessToken);

    // Keep account roles synchronized with GET /api/v1/auth/account
    const {
        data: accountResponse,
        isLoading,
        isFetching,
    } = useGetAccountQuery(undefined, {
        skip: !isAuthenticated,
    });

    const user = useMemo<AccountData | null>(() => {
        const fetched = accountResponse?.data ?? null;
        if (fetched && storedUser) {
            // Preserve newly granted roles updated locally before refetch settles
            const mergedRoles =
                storedUser.roles && storedUser.roles.includes(BUSINESS_OWNER_ROLE) && !fetched.roles?.includes(BUSINESS_OWNER_ROLE)
                    ? storedUser.roles
                    : (fetched.roles ?? storedUser.roles);
            return { ...fetched, roles: mergedRoles };
        }
        return fetched ?? storedUser;
    }, [accountResponse?.data, storedUser]);

    const roles = useMemo<string[]>(() => {
        if (!user) return [];
        if (Array.isArray(user.roles) && user.roles.length > 0) {
            return user.roles;
        }
        return user.role ? [user.role] : [];
    }, [user]);

    const hasBusinessOwnerRole = roles.includes(BUSINESS_OWNER_ROLE);

    // Avoid flashing the modal before roles are loaded from /auth/account
    const hasResolvedRoles = Boolean(user && Array.isArray(user.roles));
    const isCheckingRole = isAuthenticated && !hasResolvedRoles && (isLoading || isFetching);

    const requiresBusinessOnboarding =
        isAuthenticated && !isCheckingRole && Boolean(user) && !hasBusinessOwnerRole;

    return {
        user,
        roles,
        isAuthenticated,
        hasBusinessOwnerRole,
        isCheckingRole,
        requiresBusinessOnboarding,
    };
}
