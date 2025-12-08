import { ref, computed } from 'vue';
import { 
    getActiveSessions as apiGetActiveSessions, 
    getCompletedSessions as apiGetCompletedSessions 
} from '../services/api.js';

export function useSessions() {
    // 1. Independent State for Active Sessions
    const activeSessions = ref([]);
    const activeLoading = ref(false);
    const activeError = ref(null);

    // 2. Independent State for Completed Sessions
    const completedSessions = ref([]);
    const completedLoading = ref(false);
    const completedError = ref(null);

    /**
     * Clears both error messages.
     */
    function clearErrors() {
        activeError.value = null;
        completedError.value = null;
    }

    // ------------------------------------------------
    // Active Sessions Logic
    // ------------------------------------------------

    /**
     * Fetches the user's active/current sessions.
     * @param {Object} params - Query parameters.
     */
    async function fetchActiveSessions(params = {}) {
        activeLoading.value = true;
        activeError.value = null; // Clear error specific to this fetch

        try {
            const data = await apiGetActiveSessions(params); 
            activeSessions.value = data;
            return { success: true };
        } catch (err) {
            activeError.value = err.message || 'Failed to fetch active sessions.';
            console.error('Fetch Active Sessions Error:', err);
            return { success: false, error: activeError.value };
        } finally {
            activeLoading.value = false;
        }
    }

    // ------------------------------------------------
    // Completed Sessions Logic
    // ------------------------------------------------

    /**
     * Fetches the user's completed/past sessions.
     * @param {Object} params - Query parameters.
     */
    async function fetchCompletedSessions(params = {}) {
        completedLoading.value = true;
        completedError.value = null; // Clear error specific to this fetch

        try {
            const data = await apiGetCompletedSessions(params);
            completedSessions.value = data;
            return { success: true };
        } catch (err) {
            completedError.value = err.message || 'Failed to fetch completed sessions.';
            console.error('Fetch Completed Sessions Error:', err);
            return { success: false, error: completedError.value };
        } finally {
            completedLoading.value = false;
        }
    }

    // ------------------------------------------------
    // Return Values
    // ------------------------------------------------

    return {
        // State (Active)
        activeSessions: computed(() => activeSessions.value),
        activeLoading: computed(() => activeLoading.value),
        activeError: computed(() => activeError.value),
        
        // State (Completed)
        completedSessions: computed(() => completedSessions.value),
        completedLoading: computed(() => completedLoading.value),
        completedError: computed(() => completedError.value),
        
        // Methods
        fetchActiveSessions,
        fetchCompletedSessions,
        clearErrors,
    };
}
