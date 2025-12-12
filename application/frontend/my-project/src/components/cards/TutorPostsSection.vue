<script setup>
import { ref, computed, watch } from 'vue';
import FillForm from '../FormsComponents/FillForm.vue';
import TimeRangeForm from '../FormsComponents/TimeRangeForm.vue';
import InputForm from '../FormsComponents/InputForm.vue';

const props = defineProps({
    selectedPost: {
        type: Object,
        default: null
    }
});

const emit = defineEmits(['create-post', 'update-post', 'new-post-click']);

const isEditing = ref(false);
const isCreating = ref(false);

watch(() => props.selectedPost, (newPost) => {
    if (newPost && isEditing.value) {
        isEditing.value = false;
    }
});

const formData = ref({
    subject: '',
    professor: '',
    availability: '',
    notes: ''
});

const resetForm = () => {
    formData.value = {
        subject: '',
        professor: '',
        availability: '',
        notes: ''
    };
    isEditing.value = false;
    isCreating.value = false;
};

const startCreate = () => {
    resetForm();
    isCreating.value = true;
    emit('new-post-click');
};

const startEdit = () => {
    if (props.selectedPost) {
        formData.value = {
            subject: props.selectedPost.subject || '',
            professor: props.selectedPost.professor || '',
            availability: props.selectedPost.availability || '',
            notes: props.selectedPost.notes || ''
        };
        isEditing.value = true;
        isCreating.value = false;
    }
};

const handleSubmit = () => {
    if (isCreating.value) {
        emit('create-post', { ...formData.value });
    } else if (isEditing.value) {
        emit('update-post', { 
            id: props.selectedPost.id,
            ...formData.value 
        });
    }
    resetForm();
};

const handleCancel = () => {
    resetForm();
};

// Format availability for display (e.g., "Mon,Wed:09:00-17:00" -> "Mon, Wed: 9:00 AM - 5:00 PM")
const formatTimeRange = (availability) => {
    if (!availability || availability === '') {
        return 'Not specified';
    }
    
    // Check if format includes days (contains colon before time)
    let days = [];
    let timePart = availability;
    
    if (availability.includes(':') && availability.match(/^[A-Za-z,]+:/)) {
        const [daysPart, timeStr] = availability.split(':');
        days = daysPart.split(',').filter(d => d.trim() !== '').map(d => d.trim());
        timePart = timeStr;
    }
    
    const formatTime = (timeStr) => {
        if (!timeStr || timeStr.trim() === '') {
            return '';
        }
        const [hours, minutes] = timeStr.trim().split(':');
        const hour = parseInt(hours, 10);
        const min = minutes || '00';
        const period = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
        return `${displayHour}:${min} ${period}`;
    };
    
    const parts = timePart.split('-');
    let timeDisplay = '';
    
    if (parts.length === 2) {
        const start = formatTime(parts[0]);
        const end = formatTime(parts[1]);
        if (start && end) {
            timeDisplay = `${start} - ${end}`;
        } else if (start || end) {
            timeDisplay = start || end;
        }
    } else if (timePart && timePart.trim() !== '') {
        timeDisplay = formatTime(timePart);
    }
    
    // Combine days and time
    if (days.length > 0 && timeDisplay) {
        return `${days.join(', ')}: ${timeDisplay}`;
    } else if (days.length > 0) {
        return days.join(', ');
    } else if (timeDisplay) {
        return timeDisplay;
    }
    
    return availability;
};

// Watch for selected post changes
const displayPost = computed(() => {
    if (isCreating.value || isEditing.value) {
        return null;
    }
    return props.selectedPost;
});
</script>

<template>
    <div class="posts-section">
        <div class="posts-header">
            <h2>Posts</h2>
            <button 
                v-if="currentView !== 'form'"
                class="btn-new-post"
                @click="startCreate"
            >
                New Post
            </button>
        </div>

        <transition name="fade-slide" mode="out-in">
            <div :key="displayPost ? 'post' : (isCreating || isEditing ? 'form' : 'empty')">
                <!-- Form -->
                <div v-if="isCreating || isEditing" class="post-form-container">
                    <div class="post-form">
                        <header class="form-header">
                            <h3>{{ isCreating ? 'Create Post' : 'Edit Post' }}</h3>
                            <p class="sub">Describe your expertise and availability</p>
                        </header>

                        <form class="tutor-post-form" @submit.prevent="handleSubmit">
                            <FillForm 
                                id="subject" 
                                placeholder="Subject"
                                :modelValue="formData.subject"
                                @update:modelValue="formData.subject = $event"
                            />
                            <FillForm 
                                id="professor" 
                                placeholder="Professor"
                                :modelValue="formData.professor"
                                @update:modelValue="formData.professor = $event"
                            />
                            <InputForm 
                                id="notes" 
                                placeholder="Notes"
                                :modelValue="formData.notes"
                                @update:modelValue="formData.notes = $event"
                            />
                            <TimeRangeForm 
                                :modelValue="formData.availability"
                                @update:modelValue="formData.availability = $event"
                            />
                            <div class="actions">
                                <button type="submit" class="btn-submit">
                                    {{ isCreating ? 'Submit Post' : 'Update Post' }}
                                </button>
                                <button type="button" class="btn-cancel" @click="handleCancel">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                <div v-else-if="displayPost" class="post-display">
                    <div class="post-content">
                        <div class="post-header-actions">
                            <button class="btn-edit" @click="startEdit">
                                Edit Post
                            </button>
                        </div>
                        <div class="post-details">
                            <h3>{{ displayPost.name || displayPost.subject }}</h3>
                            <div class="post-info">
                                <p><strong>Subject:</strong> {{ displayPost.subject }}</p>
                                <p><strong>Professor:</strong> {{ displayPost.professor }}</p>
                                <p><strong>Availability:</strong> {{ formatTimeRange(displayPost.availability) }}</p>
                                <p v-if="displayPost.notes"><strong>Notes:</strong> {{ displayPost.notes }}</p>
                                <p class="post-status">
                                    <strong>Status:&nbsp;</strong> 
                                    <span :class="displayPost.status.toLowerCase()">
                                        {{ displayPost.status }}
                                    </span>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Empty State -->
                <div v-else class="empty-state">
                    <p>Select a post from the sidebar or create a new post</p>
                </div>
            </div>
        </transition>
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
