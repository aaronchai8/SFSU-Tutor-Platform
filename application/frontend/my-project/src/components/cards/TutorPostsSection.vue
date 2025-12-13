<script setup>
import { ref, computed, watch } from 'vue';
import FillForm from '../FormsComponents/FillForm.vue';
import TimeRangeForm from '../FormsComponents/TimeRangeForm.vue';
import InputForm from '../FormsComponents/InputForm.vue';
import { createTutorPost } from '../../services/api.js';

const props = defineProps({
  selectedPost: { type: Object, default: null }
});

const emit = defineEmits(['created']);

const isCreating = ref(false);

watch(() => props.selectedPost, () => { /* no-op */ });

const formData = ref({
  department: '',
  course_no: '',
  professor: '',
  description: '',
  session_type: '',     // 'Zoom' | 'In-Person'
  location: '',
  start_date: '',
  end_date: '',
  schedule: []          // [{weekday,start_time,end_time}]
});

const resetForm = () => {
  formData.value = {
    department: '',
    course_no: '',
    professor: '',
    description: '',
    session_type: '',
    location: '',
    start_date: '',
    end_date: '',
    schedule: []
  };
  isCreating.value = false;
};

const startCreate = () => {
  resetForm();
  isCreating.value = true;
};

const handleSubmit = async () => {
  // frontend guardrails (backend also validates)
  if (!formData.value.department || !formData.value.course_no || !formData.value.professor ||
      !formData.value.description || !formData.value.session_type ||
      !formData.value.start_date || !formData.value.end_date) {
    alert('Please fill all required fields.');
    return;
  }

  if (formData.value.session_type === 'In-Person' && !formData.value.location.trim()) {
    alert('Location is required for In-Person sessions.');
    return;
  }

  if (!Array.isArray(formData.value.schedule) || formData.value.schedule.length === 0) {
    alert('Please select at least one weekday and a time range.');
    return;
  }

  try {
    await createTutorPost({
      department: formData.value.department,
      course_no: formData.value.course_no,
      professor: formData.value.professor,
      description: formData.value.description,
      session_type: formData.value.session_type,
      location: formData.value.session_type === 'Zoom' ? null : formData.value.location,
      start_date: formData.value.start_date,
      end_date: formData.value.end_date,
      schedule: formData.value.schedule
    });

    alert('Post submitted for approval.');
    emit('created');
    resetForm();
  } catch (e) {
    alert(e?.message || 'Failed to create post.');
  }
};

const handleCancel = () => resetForm();

const displayPost = computed(() => (isCreating.value ? null : props.selectedPost));
</script>

<template>
  <div class="posts-section">
    <div class="posts-header">
      <h2>Posts</h2>
      <button class="btn-new-post" @click="startCreate">New Post</button>
    </div>

    <div v-if="isCreating" class="post-form-container">
      <div class="post-form">
        <header class="form-header">
          <h3>Create Post</h3>
          <p class="sub">Enter course info and availability</p>
        </header>

        <form class="tutor-post-form" @submit.prevent="handleSubmit">
          <FillForm id="department" placeholder="Department (e.g. CS)" v-model="formData.department" />
          <FillForm id="course_no" placeholder="Course No (e.g. 210)" v-model="formData.course_no" />
          <FillForm id="professor" placeholder="Professor" v-model="formData.professor" />

          <div class="field">
            <label>Session Type</label>
            <select v-model="formData.session_type">
              <option disabled value="">Select session type</option>
              <option value="Zoom">Zoom</option>
              <option value="In-Person">In-Person</option>
            </select>
          </div>

          <FillForm
            v-if="formData.session_type === 'In-Person'"
            id="location"
            placeholder="Location (e.g. Library Room 101)"
            v-model="formData.location"
          />

          <div class="field">
            <label>Start Date</label>
            <input type="date" v-model="formData.start_date" />
          </div>

          <div class="field">
            <label>End Date</label>
            <input type="date" v-model="formData.end_date" />
          </div>

          <InputForm id="description" placeholder="Description / Notes" v-model="formData.description" />

          <TimeRangeForm v-model="formData.schedule" />

          <div class="actions">
            <button type="submit" class="btn-submit">Submit Post</button>
            <button type="button" class="btn-cancel" @click="handleCancel">Cancel</button>
          </div>
        </form>
      </div>
    </div>

    <div v-else class="empty-state">
      <p>Select "New Post"  to create a new post!</p>
    </div>
  </div>
</template>



<style scoped>
.posts-section {
    flex: 1;
    padding: 20px;
    background-color: white;
    display: flex;
    flex-direction: column;
    gap: 16px;
    height: calc(100vh - 100px);
    overflow: hidden;
}

.posts-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 12px;
    border-bottom: 2px solid #253D2C;
    flex-shrink: 0;
}

.posts-header h2 {
    color: #253D2C;
    font-size: 24px;
    font-weight: 700;
    margin: 0;
}

.btn-new-post {
    padding: 8px 16px;
    background-color: #253D2C;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    font-size: 14px;
    transition: all 0.2s ease;
}

.btn-new-post:hover {
    background-color: #2E6F40;
}

.btn-new-post:active {
    transform: scale(0.95);
}

.post-form-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    overflow-x: hidden;
    padding: 10px 20px 80px 20px;
    position: relative;
}

/* Custom scrollbar styling */
.post-form-container::-webkit-scrollbar {
    width: 8px;
}

.post-form-container::-webkit-scrollbar-track {
    background: #F5F9F1;
    border-radius: 4px;
}

.post-form-container::-webkit-scrollbar-thumb {
    background: #68BA7F;
    border-radius: 4px;
}

.post-form-container::-webkit-scrollbar-thumb:hover {
    background: #5AA66F;
}

.post-form {
    width: 100%;
    max-width: 600px;
    margin: 0 auto;
    background-color: #F5F9F1;
    border-radius: 8px;
    padding: 20px;
    padding-bottom: 40px;
    border: 1px solid #E8F5E9;
    min-height: fit-content;
}

.form-header h3 {
    color: #253D2C;
    font-size: 22px;
    margin: 0 0 6px 0;
}

.form-header .sub {
    font-size: 15px;
    color: #2E6F40;
    font-weight: 600;
    margin: 0 0 16px 0;
}

.tutor-post-form {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.actions {
    display: flex;
    gap: 10px;
}

.btn-submit {
    padding: 8px 15px;
    background-color: #253D2C;
    color: white;
    border: none;
    width: auto;
    border-radius: 30px;
    text-decoration: none;
    display: inline-block;
    cursor: pointer;
    font-weight: 600;
    text-align: center;
    font-size: 17px;
    transition: all 0.2s ease;
}

.btn-submit:hover {
    background-color: #2E6F40;
}

.btn-cancel {
    padding: 8px 15px;
    background-color: #F5F9F1;
    color: #253D2C;
    border: 2px solid #253D2C;
    width: auto;
    border-radius: 30px;
    text-decoration: none;
    display: inline-block;
    cursor: pointer;
    font-weight: 600;
    text-align: center;
    font-size: 17px;
    transition: all 0.2s ease;
}

.btn-cancel:hover {
    background-color: #E8F5E9;
}

.post-display {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    padding: 10px 0;
}

.post-content {
    background-color: #253D2C;
    color: #CFFFDC;
    border-radius: 8px;
    padding: 24px;
    display: flex;
    flex-direction: column;
    min-height: 100%;
}

.post-header-actions {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 16px;
}

.btn-edit {
    padding: 6px 12px;
    background-color: #68BA7F;
    color: #253D2C;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    font-size: 14px;
    transition: all 0.2s ease;
}

.btn-edit:hover {
    background-color: #5AA66F;
}

.btn-edit:active {
    transform: scale(0.95);
}

.post-details h3 {
    color: white;
    font-size: 28px;
    font-weight: 700;
    margin: 0 0 20px 0;
    border-bottom: 2px solid #68BA7F;
    padding-bottom: 12px;
}

.post-info {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.post-info p {
    margin: 0;
    font-size: 16px;
    line-height: 1.6;
    color:white;
    font-weight: 600;
}

.post-info strong {
    font-weight: 700;
    color: #68BA7F;
}

.post-status {
    padding-top: 16px;
    border-top: 1px solid #68BA7F;
}

.post-status span {
    padding: 4px 12px;
    border-radius: 12px;
    font-size: 14px;
    font-weight: 600;
    text-transform: capitalize;
}

.post-status span.accepted {
    background-color: #C8E6C9;
    color: #2E7D32;
}

.post-status span.denied {
    background-color: #FFCDD2;
    color: #C62828;
}

.post-status span.pending {
    background-color: #FFE082;
    color: #F57C00;
}

.empty-state {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
    color: #68BA7F;
    font-size: 16px;
    text-align: center;
    padding: 40px;
}

.empty-state p {
    margin: 0;
    font-weight: 600;
    color: #253D2C;
}

/* Fade + slide transition */
.fade-slide-enter-active, .fade-slide-leave-active {
    transition: all 0.4s ease;
}
.fade-slide-enter-from, .fade-slide-leave-to {
    opacity: 0;
    transform: translateX(-20px);
}
.fade-slide-enter-to, .fade-slide-leave-from {
    opacity: 1;
    transform: translateX(0);
}
</style>
