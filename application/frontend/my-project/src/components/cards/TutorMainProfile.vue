<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  tutor: { type: Object, required: true },
  isAuthenticated: { type: Boolean, required: true },
  currentUserId: { type: [Number, String, null], default: null },
  submitRequest: { type: Function, required: true }
})

const emit = defineEmits(['unauthenticated-click'])

const popupMessage = ref(null)
let popupTimer = null

const showMessageModal = ref(false)
const optionalMessage = ref('')

const isOwnPost = computed(() => {
  const currentId = Number(props.currentUserId)
  const tutorId = Number(props.tutor.id || props.tutor.tutor_id)
  return currentId === tutorId
})

function showPopup(message, durationMs = 2000) {
  clearTimeout(popupTimer)
  popupMessage.value = message
  popupTimer = setTimeout(() => {
    popupMessage.value = null
  }, durationMs)
}

function handleButtonClick() {
  clearTimeout(popupTimer)
  popupMessage.value = null

  if (!props.isAuthenticated) {
    emit(
      'unauthenticated-click',
      'You must log in or register to submit a request.'
    )
    return
  }

  if (isOwnPost.value) {
    showPopup('Cannot request your own post.')
    return
  }

  showMessageModal.value = true
}

async function handleSubmitRequest() {
  try {
    await props.submitRequest(props.tutor, optionalMessage.value)
    closeMessageModal()
    showPopup('Request successfully sent!')
  } catch (err) {
    showMessageModal.value = false
    showPopup(err?.message || 'Failed to submit request')
  }
}

function closeMessageModal() {
  optionalMessage.value = ''
  showMessageModal.value = false
}
</script>

<template>
  <div class="profile-page">
    <div class="profile-content">
      <div class="card post-info">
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
        
        <div class="schedule-section">
          <p class="schedule-title"><strong>Schedule:</strong></p>
          <ul class="schedule-list">
            <li v-for="(item, index) in tutor.schedule" :key="index" class="schedule-item">
              {{ item }}
            </li>
          </ul>
        </div>
        
        <p><strong>Notes:</strong> {{ tutor.description }}</p>
        
        <button class="submit-btn" @click="handleButtonClick">
          Submit Request
        </button>
      </div>
    </div>
    
    <div v-if="showMessageModal" class="confirmation-overlay">
      <div class="confirmation-popup message-modal">
        <p class="modal-title">Optional message (1 total)</p>

        <textarea
          v-model="optionalMessage"
          rows="4"
          class="modal-textarea"
          placeholder="This message will count as your 1 permitted message for the session"
        />

        <div class="modal-actions">
          <button class="submit-btn" @click="handleSubmitRequest">
            Send Request
          </button>
          <button
            class="submit-btn cancel-btn"
            @click="closeMessageModal"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>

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
  background-color: white;
}

.profile-content {
  display: flex;
  justify-content: center;
  padding: 20px 0;
}

.card {
  background-color: #a4d3a1;
  color: #cfffdd;
  width: 300px;
  height: 420px;
  padding: 20px;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.schedule-section {
  /* Use text-align: left if the parent form had text-align: center; */
  text-align: left; 
}

.schedule-title {
  /* Reduce margin from the default paragraph style for a tighter look */
  margin-bottom: 0px; 
}

.schedule-list {
  /* Reset default list styles and align the list to the content */
  margin-top: 5px;
  margin-left: 20px; /* Adjust for padding on the list markers */
  padding-left: 0;
  list-style-type: decimal; /* Use numbers for an ordered list */
}

.schedule-item {
  color: white;
  font-weight: 600;
  font-size: 16px;
  line-height: 1.5;
  margin-bottom: 2px;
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

.post-info {
  background-color: #253d2c;
}

.post-info p {
  color: white;
  font-weight: 600;
}

.post-info strong {
  color: #68ba7f;
}

.submit-btn {
  background-color: #68ba7f;
  color: #253d2c;
  border: none;
  width: 200px;
  padding: 6px 12px;
  border-radius: 6px;
  font-weight: 700;
  cursor: pointer;
  margin-top: 12px;
  margin-top: auto;
  align-self: center
}

.confirmation-overlay {
  position: fixed;
  inset: 0;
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
  background-color: #5aa66f;
}

.confirmation-popup.failure {
  background-color: #c00;
}

.message-modal {
  background-color: #253d2c;
  width: 360px;
  padding: 24px;
  border-radius: 12px;
  text-align: left;
}

.modal-title {
  font-size: 18px;
  font-weight: 700;
  color: #68ba7f;
}

.modal-textarea {
  width: 100%;
  border-radius: 8px;
  padding: 10px;
  resize: none;
  background-color: #f5fff8;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 14px;
}

.cancel-btn {
  background-color: #a4d3a1;
}
</style>
