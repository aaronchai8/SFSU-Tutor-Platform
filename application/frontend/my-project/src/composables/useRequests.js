import { ref, computed } from 'vue';
import { submitPostRequest as apiSubmitPostRequest } from '../services/api.js';

/**
 * Composable for managing the state and submission logic
 * related to a single tutor post request action.
 * NOTE: This is for POST /api/post-requests only.
 */
export function useRequest() {
    // State for the submission action
    const submitLoading = ref(false);
    const submitError = ref(null);
    const submitSuccess = ref(false);

    /**
     * Submits a request to a tutor for a specific post.
     * @param {number|string} postId - The ID of the post being requested.
     * @param {string} message - Optional initial message (1 allowed total).
     */
    async function submitRequest(postId, message = "") {
        submitLoading.value = true;
        submitError.value = null;
        submitSuccess.value = false;

        try {
            // API handles POST /api/post-requests
            await apiSubmitPostRequest(postId, message);

            submitSuccess.value = true;
            return { success: true };
        } catch (err) {
            submitError.value =
                err.message || 'Failed to submit the request.';
            console.error('Submit Request Error:', err);

            // Re-throw so calling component can handle UI flow
            throw err;
        } finally {
            submitLoading.value = false;
        }
    }

    /**
     * Clears any submission error or success state.
     */
    function clearSubmitStatus() {
        submitError.value = null;
        submitSuccess.value = false;
    }

    return {
        // State
        submitLoading: computed(() => submitLoading.value),
        submitError: computed(() => submitError.value),
        submitSuccess: computed(() => submitSuccess.value),

        // Methods
        submitRequest,
        clearSubmitStatus,
    };
}
