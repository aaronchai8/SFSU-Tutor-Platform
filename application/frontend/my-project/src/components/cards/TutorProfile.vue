<script setup>
import { ref } from 'vue'

const props = defineProps({
    tutor: {
        type: Object,
        required: true
    }
})

const emit = defineEmits(['submit-request'])

const showPopup = ref(false)
const message = ref('')
const showConfirmation = ref(false)
const fadeOut = ref(false)

function openPopup() {
    showPopup.value = true
}

function closePopup() {
    showPopup.value = false
    message.value = ''
}

function submitRequest() {
    if (message.value.trim()) {
        emit('submit-request', { 
            tutor: props.tutor, 
            message: message.value 
        })
        
        showPopup.value = false
        message.value = ''
        
        showConfirmation.value = true
        fadeOut.value = false

        setTimeout(() => fadeOut.value = true, 1000)
        setTimeout(() => showConfirmation.value = false, 1500)
    }
}
</script>

<template>
    <div class="profile-page">
        <div class="profile-content">
            <div class="card tutor-info">
                <h2 class="card-title">Tutor</h2>
                <h3>{{ tutor.name }}</h3>
                <p><strong>Email:</strong> {{ tutor.email }}</p>
            </div>

            <div class="card post-info">
                <h2 class="card-title">Post Details</h2>
                <p><strong>Class:</strong> {{ tutor.subject }}</p>
                <p><strong>Location:</strong> {{ tutor.location }}</p>
                <p><strong>Schedule:</strong> {{ tutor.schedule || tutor.date }}</p>
                <p v-if="tutor.professor"><strong>Professor:</strong> {{ tutor.professor }}</p>
                <p v-if="tutor.notes"><strong>Notes:</strong> {{ tutor.notes }}</p>

                <button 
                    class="submit-btn" 
                    @click="openPopup">
                    Submit Request
                </button>
            </div>
        </div>

        <!-- Popup Modal -->
        <div v-if="showPopup" class="overlay" @click.self="closePopup">
            <div class="popup">
                <h2>Send a Message to {{ tutor.name }}</h2>
                <textarea
                    v-model="message"
                    placeholder="Message to the tutor required..."
                    maxlength="500"
                />
                <div class="popup-buttons">
                    <button class="cancel-btn" @click="closePopup">Cancel</button>
                    <button 
                        class="popup-submit-btn" 
                        :disabled="!message.trim()"
                        @click="submitRequest"
                    >
                        Submit Request
                    </button>
                </div>
            </div>
        </div>

        <!-- Confirmation -->
        <div v-if="showConfirmation" class="confirmation-overlay">
            <div class="confirmation-popup" :class="{ fade: fadeOut }">
                Request Sent!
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
    background-color: #253D2C;
    color: #CFFFDC;
    border-radius: 8px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    word-wrap: break-word;
}

.card h3 {
    margin: 0;
    font-size: 22px;
}

.card p {
    margin: 0;
    font-size: 15px;
    line-height: 1.5;
}

.card-title {
    font-size: 20px;
    font-weight: 700;
    margin: 0 0 8px 0;
    border-bottom: 2px solid currentColor;
    padding-bottom: 4px;
}

.tutor-info {
    background-color: #68BA7F;
    color: #253D2C;
}

.post-info {
    background-color: #253D2C;
    color: white;
}

.submit-btn {
    background-color: #68BA7F;
    color: #253D2C;
    border: none;
    padding: 12px 20px;
    border-radius: 6px;
    font-weight: 700;
    cursor: pointer;
    align-self: flex-start;
    margin-top: 12px;
    transition: background-color 0.2s ease;
    font-size: 14px;
}

.submit-btn:hover {
    background-color: #5AA66F;
}

/* Popup Overlay */
.overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0,0,0,0.4);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
    backdrop-filter: blur(3px);
}

.popup {
    background-color: #F5F9F1;
    color: #253D2C;
    padding: 30px 40px;
    border-radius: 12px;
    width: 450px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
    display: flex;
    flex-direction: column;
    gap: 20px;
    animation: fadeIn 0.25s ease;
}

.popup h2 {
    margin: 0;
    font-size: 22px;
    border-bottom: 2px solid #68BA7F;
    padding-bottom: 8px;
}

.popup textarea {
    width: 100%;
    min-height: 120px;
    border-radius: 8px;
    border: 1px solid #68BA7F;
    padding: 10px;
    font-size: 15px;
    resize: none;
    background-color: #ffffff;
    font-family: inherit;
}

.popup textarea:focus {
    outline: none;
    border-color: #253D2C;
}

.popup-buttons {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
}

.cancel-btn,
.popup-submit-btn {
    padding: 12px 20px;
    font-weight: 700;
    border-radius: 6px;
    cursor: pointer;
    border: none;
    font-size: 14px;
    transition: background-color 0.2s ease;
}

.cancel-btn {
    background-color: #ccc;
    color: #253D2C;
}

.cancel-btn:hover {
    background-color: #b5b5b5;
}

.popup-submit-btn {
    background-color: #68BA7F;
    color: #253D2C;
}

.popup-submit-btn:disabled {
    background-color: #A4D3A1;
    cursor: not-allowed;
    opacity: 0.6;
}

.popup-submit-btn:hover:not(:disabled) {
    background-color: #5AA66F;
}

/* Confirmation */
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
    background-color: #ffffff;
    color: #000000;
    padding: 60px 80px;
    border-radius: 10px;
    border: 5px solid #616161;
    font-weight: 700;
    font-size: 40px;
    opacity: 1;
    transition: opacity 0.5s ease, transform 0.5s ease;
    text-align: center;
}

.confirmation-popup.fade {
    opacity: 0;
    transform: translateY(-20px);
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