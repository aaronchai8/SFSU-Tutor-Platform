<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
    tutor: { type: Object, required: true },
    isAuthenticated: { type: Boolean, required: true },
    currentUserId: { type: [Number, String, null], default: null },
    submitRequest: { type: Function, required: true }
})

const emit = defineEmits(['submit-request', 'unauthenticated-click'])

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
                    <h2>{{ tutor.tutorName }}</h2>
                </div>

                <p><strong>Class:</strong> {{ tutor.subject }}</p>
                <p><strong>Location:</strong> {{ tutor.location }}</p>
                <p><strong>Schedule:</strong> {{ tutor.schedule?.join(', ') }}</p>

                <p v-if="tutor.professor">
                    <strong>Professor:</strong> {{ tutor.professor }}
                </p>

                <p v-if="tutor.description">
                    <strong>Description:</strong> {{ tutor.description }}   
                </p>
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

/* Mobile responsive styles */
@media (max-width: 768px) {
    .profile-page {
        padding: 15px;
    }

    .profile-content {
        gap: 15px;
    }

    .card {
        padding: 16px;
        gap: 10px;
    }

    .tutor-name-container {
        flex-direction: column;
        align-items: flex-start;
        gap: 10px;
    }

    .tutor-photo {
        width: 60px;
        height: 60px;
    }

    .card h2 {
        font-size: 20px;
        padding-bottom: 10px;
    }

    .card p {
        font-size: 14px;
    }

    .card-title {
        font-size: 18px;
    }

    .confirmation-popup {
        margin: 0 20px;
        padding: 18px 24px;
    }

    .confirmation-popup p {
        font-size: 16px;
    }
}

@media (max-width: 480px) {
    .profile-page {
        padding: 10px;
    }

    .card {
        padding: 14px;
        border-radius: 6px;
    }

    .tutor-photo {
        width: 50px;
        height: 50px;
    }

    .card h2 {
        font-size: 18px;
    }

    .card p {
        font-size: 13px;
    }

    .card-title {
        font-size: 16px;
    }

    .submit-btn {
        padding: 8px 14px;
        font-size: 13px;
    }
}
</style>

