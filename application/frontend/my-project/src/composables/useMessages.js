import { ref, computed } from 'vue';
import { 
    getSessionMessages as apiGetSessionMessages, 
    sendMessage as apiSendMessage 
} from '../services/api.js';

export function useMessages() {
    // State to hold the messages for the currently selected session
    const messages = ref([]);
    const messagesLoading = ref(false);
    const messagesError = ref(null);

    /**
     * Fetches the conversation history for a specific session (request).
     * @param {number} requestId - The ID of the post_request
     */
    async function fetchMessages(requestId) {
        if (!requestId) {
            messages.value = [];
            messagesError.value = "Request ID is required to fetch messages.";
            return;
        }

        messagesLoading.value = true;
        messagesError.value = null;

        try {
            const data = await apiGetSessionMessages(requestId);
            messages.value = data;
            return { success: true };
        } catch (err) {
            messagesError.value = err.message || 'Failed to fetch messages.';
            console.error('Fetch Messages Error:', err);
            return { success: false, error: messagesError.value };
        } finally {
            messagesLoading.value = false;
        }
    }

    /**
     * Sends a new message for a specific session.
     * @param {number} requestId - The ID of the post_request (session).
     * @param {string} content - The content of the message.
     */
    async function sendMessage(requestId, content) {
        if (!requestId || !content.trim()) {
            messagesError.value = "Message content and Request ID are required.";
            return { success: false, error: messagesError.value };
        }

        try {
            await apiSendMessage(requestId, content.trim());
            await fetchMessages(requestId); 
            return { success: true };
        } catch (err) {
            // API returns the specific reason why the message failed (e.g., limit reached)
            const errorMsg = err.message || 'Failed to send message.';
            messagesError.value = errorMsg; 
            console.error('Send Message Error:', err);
            return { success: false, error: messagesError.value };
        }
    }
    
    /**
     * Resets the state when navigating away or selecting a new session.
     */
    function resetMessagesState() {
        messages.value = [];
        messagesLoading.value = false;
        messagesError.value = null;
    }

    // ------------------------------------------------
    // Return Values
    // ------------------------------------------------

    return {
        // State
        messages: computed(() => messages.value),
        messagesLoading: computed(() => messagesLoading.value),
        messagesError: computed(() => messagesError.value),
        
        // Methods
        fetchMessages,
        sendMessage,
        resetMessagesState
    };
}