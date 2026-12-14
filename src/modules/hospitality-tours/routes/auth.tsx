import { Navigate, Route } from 'react-router';

/**
 * Legacy Hospitality & Tours auth routes redirect directly to the application's
 * centralized `/auth/*` pages so all verticals share a single authentication flow.
 */
export function HospitalityToursAuthRoutes() {
    return (
        <Route path="hospitality-tours/auth">
            <Route index element={<Navigate to="/auth/login" replace />} />
            <Route path="login" element={<Navigate to="/auth/login" replace />} />
            <Route path="signup" element={<Navigate to="/auth/signup" replace />} />
            <Route path="forgot-password" element={<Navigate to="/auth/forgot-password" replace />} />
            <Route path="forgot-password/verify" element={<Navigate to="/auth/forgot-password/verify" replace />} />
            <Route path="reset-password/*" element={<Navigate to="/auth/forgot-password" replace />} />
            <Route path="*" element={<Navigate to="/auth/login" replace />} />
        </Route>
    );
}
