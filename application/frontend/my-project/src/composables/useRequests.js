import { ref, computed } from 'vue';
import { submitPostRequest as apiSubmitPostRequest } from '../services/api.js';

/**
 * Composable for managing the state and submission logic
 * related to a single tutor post request action.
 * * NOTE: For now this is designed for the action (POST /api/post-requests), 
 * not fetching lists of requests.
 */
export function useRequest() {
    // State for the submission action
    const submitLoading = ref(false);
    const submitError = ref(null);
    const submitSuccess = ref(false);

    /**
     * Submits a request to a tutor for a specific post.
     * @param {number|string} postId - The ID of the post being requested.
     */
    async function submitRequest(postId) {
        submitLoading.value = true;
        submitError.value = null;
        submitSuccess.value = false;

        try {
            // The API function (from api.js) handles the actual POST request
            await apiSubmitPostRequest(postId);
            
            submitSuccess.value = true;
            return { success: true };
            
        } catch (err) {
            submitError.value = err.message || 'Failed to submit the request.';
            console.error('Submit Request Error:', err);
            
            // Re-throw the error so the calling component (DashBoardTutor) 
            // can catch it and handle its UI flow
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