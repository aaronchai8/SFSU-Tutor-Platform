<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
    tutor: { type: Object, required: true },
    isAuthenticated: { type: Boolean, required: true },
    currentUserId: { type: [Number, String, null], default: null },
    submitRequest: { type: Function, required: true }   // <--- ADD THIS
})

const emit = defineEmits(['submit-request', 'unauthenticated-click'])


const popupMessage = ref(null) 
let popupTimer = null // To manage the timeout for hiding the message


// Checks if the logged-in user owns this post
const isOwnPost = computed(() => {
    const currentId = Number(props.currentUserId); // force number
    const tutorId = Number(props.tutor.id || props.tutor.tutor_id); // force number
    return currentId === tutorId;  
});


/**
 * Displays a temporary message popup.
 * @param {string} message The message to show ('Success', 'Own Post', 'Already Sent')
 * @param {string} durationMs How long to show the message.
 */
const showPopup = (message, durationMs = 2000) => {
    // Clear any existing timer to prevent conflicts
    clearTimeout(popupTimer) 
    
    popupMessage.value = message
    
    // Set a new timer to clear the message
    popupTimer = setTimeout(() => {
        popupMessage.value = null
    }, durationMs)
}

// Handles the button click flow 
async function handleButtonClick() {
    // Clear previous popup message immediately upon new click
    clearTimeout(popupTimer)
    popupMessage.value = null 

    // 1. Check Authentication (handled by parent modal)
    if (!props.isAuthenticated) {
        emit('unauthenticated-click', 'You must log in or register to submit a request.');  
        return;
    }
    
    // 2. Prevent Self-Request
    if (isOwnPost.value) {
        showPopup('Cannot request your own post.', 2000)
        return; 
    }

    // 3. Submit Request
    try {
        // Await the API call from the parent (DashboardTutor.vue)
        await props.submitRequest(props.tutor)
        
        // Success: Only runs if the parent's API call was successful (200 OK)
        showPopup('Request successfully sent!', 2000)

    } catch (err) {
        const msg = err?.message || "Unknown error";

        // Let backend errors pass through directly unless you want to map them
        let displayMsg = msg;

        // Optional nicer aliases — tweak as needed:
        if (msg.includes("pending") || msg.includes("accepted")) {
            displayMsg = "Request already sent.";
        }
        if (msg.includes("own tutor post")) {
            displayMsg = "Cannot request your own post.";
        }

        showPopup(displayMsg, 2000);
        console.error("Request submission failed:", err);
    }
}
</script>

<template>
    <div class="profile-page">
        <div class="profile-content">
            <div class="card post-info">
                <h2 class="card-title">Post Details</h2>

                <div class="tutor-name-container">
                    <img
                        v-if="tutor.image"
                        :src="tutor.image"
                        alt="Tutor Photo"
                        class="tutor-photo"
                    />
                    <h2>{{ tutor.tutor_name }}</h2>
                </div>

                <p><strong>Class:</strong> {{ tutor.subject }}</p>
                <p><strong>Location:</strong> {{ tutor.location }}</p>
                <p><strong>Schedule:</strong> {{ tutor.schedule.join(' / ') }}</p>

                <p v-if="tutor.professor">
                    <strong>Professor:</strong> {{ tutor.professor }}
                </p>

                <button
                    class="submit-btn"
                    @click="handleButtonClick"
                >
                    Submit Request
                </button>
            </div>
        </div>

        <!-- Popup Overlay -->
        <div
            v-if="popupMessage"
            class="confirmation-overlay"
            @click="popupMessage = null"
        >
            <div
                class="confirmation-popup"
                :class="{
                    success: popupMessage.includes('successfully sent'),
                    failure: !popupMessage.includes('successfully sent')
                }"
            >
                <p>{{ popupMessage }}</p>
            </div>
        </div>
    </div>
</template>


<style scoped>
.profile-page {
    flex: 1;
    padding: 20px;
    background-color: white;
}

.profile-content {
    display: flex;
    flex-direction: column;
    gap: 20px;
    max-width: 600px;
}

.card {
    background-color: #A4D3A1;
    color: #CFFFDC;
    border-radius: 8px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    word-wrap: break-word;
}

.card .tutor-info {
    background-color: #A4D3A1;
    color: #CFFFDC;
    border-radius: 8px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    word-wrap: break-word;
}

.tutor-name-container {
    display: flex;
    align-items: center;
    gap: 12px;
}

.tutor-photo {
    width: 70px;
    height: 70px;
    border-radius: 50%;
    object-fit: cover;
}

.card h2 {
    color: white;
    font-size: 24px;
    font-weight: 700;
    margin: 0;
    padding-bottom: 12px;
}

.card p {
    margin: 0;
    font-size: 16px;
    line-height: 1.5;
}

.card-title {
    font-size: 20px;
    font-weight: 700;
    margin: 0 0 8px 0;
    border-bottom: 2px solid #5AA66F;
    padding-bottom: 4px;
    color: white;
}

.tutor-info {
    background-color: #68BA7F;
    color: #253D2C;
}

.post-info {
    background-color: #253D2C;
}

.post-info p {
    color: white;
    font-weight: 600;
}

.post-info strong {
    color: #68BA7F;
}

.submit-btn {
    background-color: #68BA7F;
    color: #253D2C;
    border: none;
    padding: 6px 12px;
    border-radius: 6px;
    font-weight: 700;
    cursor: pointer;
    align-self: flex-start;
    margin-top: 12px;
    transition: background-color 0.2s ease;
    font-size: 14px;
}

.submit-btn:hover:not(:disabled) {
    background-color: #5AA66F;
}

.submit-btn:disabled {
    background-color: #A4D3A1;
    cursor: not-allowed;
    color: #253D2C;
}

/* ------------------------------------------- */
/* Confirmation Styles                         */
/* ------------------------------------------- */
.confirmation-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.4);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1500;
}

.confirmation-popup {
    padding: 20px 30px;
    border-radius: 8px;
    color: white;
    font-weight: bold;
    text-align: center;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    transition: opacity 0.3s ease, transform 0.3s ease;
    animation: fadeIn 0.3s forwards;
}

.confirmation-popup p {
    margin: 0;
    font-size: 18px;
}

.confirmation-popup.success {
    background-color: #5AA66F;
}

.confirmation-popup.failure {
    background-color: #c00;
}

@keyframes fadeIn {
    from {
        opacity: 0;
        transform: scale(0.95);
    }
    to {
        opacity: 1;
        transform: scale(1);
    }
}
</style>

