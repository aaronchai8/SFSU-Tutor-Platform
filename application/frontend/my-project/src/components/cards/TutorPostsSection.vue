<script setup>
import { ref, computed, watch } from 'vue';
import FillForm from '../FormsComponents/FillForm.vue';
import DropdownForm from '../FormsComponents/DropdownForm.vue';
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

// Watch for selected post changes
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

// Computed for displaying current content
const currentView = computed(() => {
    if (isCreating.value || isEditing.value) return 'form';
    if (props.selectedPost) return 'post';
    return 'empty';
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
            <div :key="currentView">
                <!-- Form -->
                <div v-if="currentView === 'form'" class="post-form-container">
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
                            <DropdownForm 
                                :modelValue="formData.availability"
                                @update:modelValue="formData.availability = $event"
                            />
                            <InputForm 
                                id="notes" 
                                placeholder="Notes"
                                :modelValue="formData.notes"
                                @update:modelValue="formData.notes = $event"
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

                <!-- Post Display -->
                <div v-else-if="currentView === 'post'" class="post-display">
                    <div class="post-content">
                        <div class="post-header-actions">
                            <button class="btn-edit" @click="startEdit">
                                Edit Post
                            </button>
                        </div>
                        <div class="post-details">
                            <h3>{{ props.selectedPost.name || props.selectedPost.subject }}</h3>
                            <div class="post-info">
                                <p><strong>Subject:</strong> {{ props.selectedPost.subject }}</p>
                                <p><strong>Professor:</strong> {{ props.selectedPost.professor }}</p>
                                <p><strong>Availability:</strong> {{ props.selectedPost.availability }}</p>
                                <p v-if="props.selectedPost.notes"><strong>Notes:</strong> {{ props.selectedPost.notes }}</p>
                                <p class="post-status">
                                    <strong>Status:</strong>&nbsp;
                                    <span :class="props.selectedPost.status.toLowerCase()">
                                        {{ props.selectedPost.status }}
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
}

.posts-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 12px;
    border-bottom: 2px solid #253D2C;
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
    justify-content: center;
    align-items: flex-start;
    padding: 20px 0;
}

.post-form {
    width: 100%;
    max-width: 600px;
}

.form-header h3 {
    color: #253D2C;
    font-size: 24px;
    margin: 0 0 8px 0;
}

.form-header .sub {
    font-size: 16px;
    color: #2E6F40;
    font-weight: 600;
    margin: 0 0 20px 0;
}

.tutor-post-form {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.actions {
    display: flex;
    gap: 10px;
    margin-top: 8px;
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
}

.post-content {
    background-color: #253D2C;
    color: #CFFFDC;
    border-radius: 8px;
    padding: 24px;
    min-height: 400px;
    display: flex;
    flex-direction: column;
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
