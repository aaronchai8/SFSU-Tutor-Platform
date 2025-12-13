<script setup>
import { ref, computed } from "vue";
import TutorSearchBar from "../../FilterTutors/SearchTutorBar.vue";

const props = defineProps({
    tutors: {
        type: Array,
        default: () => []
    }
});

const emit = defineEmits(["update-status", "view-profile"]);

const activeTab = ref("all");

const allTutors = computed(() => props.tutors.filter(t => t.status === "accepted" || t.status === "denied" || t.status === "pending"));
const requestTutors = computed(() => props.tutors.filter(t => t.status === "pending"));

</script>

<template>
    <div class="request-section">

        <div class="request-header">
            <TutorSearchBar />

            <div class="filter-toggle">
                <button 
                    class="filter-btn"
                    :class="{ active: activeTab === 'all' }"
                    @click="activeTab = 'all'"
                >
                    All Tutors
                </button>

                <button 
                    class="filter-btn"
                    :class="{ active: activeTab === 'requests' }"
                    @click="activeTab = 'requests'"
                >
                    Pending
                </button>
            </div>
        </div>

        <div class="request-list">
            <TransitionGroup name="list" tag="div" style="display: contents;" v-if="activeTab === 'all'">
                <div 
                    v-for="tutor in allTutors" 
                    :key="tutor.id"
                    class="request-card clickable"
                    @click="emit('view-profile', tutor)"
                >
                    <div class="request-card-header">
                        <div class="student-info">
                            <img class="student-img" :src="tutor.image || 'https://via.placeholder.com/50'" alt="Tutor photo" />
                            <h3>{{ tutor.name }}</h3>
                        </div>

                        <span class="request-status-badge" :class="tutor.status">
                            {{ tutor.status }}
                        </span>
                    </div>

                    <div class="request-card-body">
                        <p><strong>Class:</strong> {{ tutor.subject }}</p>
                        <p><strong>Location:</strong> {{ tutor.location }}</p>
                        <p class="request-date">{{ tutor.date }}</p>
                    </div>
                </div>
            </TransitionGroup>

            <TransitionGroup name="list" tag="div" style="display: contents;" v-if="activeTab === 'requests'">
                <div 
                    v-for="tutor in requestTutors" 
                    :key="tutor.id"
                    class="request-card clickable"
                    @click="emit('view-profile', tutor)"
                >
                    <div class="request-card-header">
                        <div class="student-info">
                            <img class="student-img" :src="tutor.image || 'https://via.placeholder.com/50'" alt="Tutor photo" />
                            <h3>{{ tutor.name }}</h3>
                        </div>

                        <span class="request-status-badge" :class="tutor.status">
                            {{ tutor.status }}
                        </span>
                    </div>

                    <div class="request-card-body">
                        <p><strong>Class:</strong> {{ tutor.subject }}</p>
                        <p><strong>Location:</strong> {{ tutor.location }}</p>
                        <p class="request-date">{{ tutor.date }}</p>
                    </div>
                </div>
            </TransitionGroup>

            <div v-if="activeTab === 'requests' && requestTutors.length === 0" class="no-requests">
                <p>No requests found</p>
            </div>
        </div>

    </div>
</template>

<style scoped>
/* ---- TRANSITION ---- */
.list-enter-from {
    opacity: 0;
    transform: translateY(-15px);
}
.list-enter-to {
    opacity: 1;
    transform: translateY(0);
}
.list-enter-active {
    transition: all 0.3s ease;
}

.list-leave-from {
    opacity: 1;
    transform: translateY(0);
}
.list-leave-to {
    opacity: 0;
    transform: translateY(20px);
}
.list-leave-active {
    transition: all 0.3s ease;
}

/* ---- REQUEST SECTION ---- */
.request-section {
    flex: 1;
    padding: 20px;
    background-color: white;
    display: flex;
    flex-direction: column;
    gap: 16px;
    max-height: calc(100vh - 80px);
}

.request-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 12px;
    border-bottom: 2px solid #253D2C;
    flex-wrap: wrap;
    gap: 12px;
}

.request-header h2 {
    color: #253D2C;
    font-size: 24px;
    font-weight: 700;
    margin: 0;
}

.filter-toggle {
    display: flex;
    gap: 4px;
    background-color: #F5F9F1;
    border-radius: 6px;
    padding: 4px;
}

.filter-btn {
    padding: 6px 12px;
    background-color: transparent;
    color: #253D2C;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-weight: 600;
    font-size: 14px;
    transition: all 0.2s ease;
}

.filter-btn.active {
    background-color: #253D2C;
    color: white;
}

.filter-btn:hover {
    background-color: #E8F5E9;
}

.filter-btn.active:hover {
    background-color: #2E6F40;
}

/* Mobile responsive styles */
@media (max-width: 768px) {
    .request-section {
        padding: 15px;
        max-height: none;
    }

    .request-header {
        flex-direction: column;
        align-items: stretch;
        gap: 12px;
    }

    .filter-toggle {
        width: 100%;
        justify-content: center;
    }
}

@media (max-width: 480px) {
    .request-section {
        padding: 10px;
    }

    .filter-btn {
        padding: 8px 10px;
        font-size: 13px;
        flex: 1;
        text-align: center;
    }
}

/* LIST */
.request-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
    max-height: calc(100vh - 80px);
    overflow-y: auto;
    padding-top: 10px;
}

/* CARD */
.request-card {
    background-color: #F5F9F1;
    border-radius: 8px;
    padding: 16px;
    border: 1px solid #E8F5E9;
    transition: all 0.2s ease;
}

.request-card.clickable {
    cursor: pointer;
}

.request-card.clickable:hover {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    transform: translateY(-3px);
    border-color: #68BA7F;
}

.request-card:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
}

/* HEADER */
.request-card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
}

.student-info {
    display: flex;
    align-items: center;
    gap: 12px;
}

.student-img {
    width: 50px;
    height: 50px;
    object-fit: cover;
    border-radius: 50%;
}

.request-card-header h3 {
    color: #253D2C;
    font-size: 20px;
    font-weight: 700;
    margin: 0;
}

.request-status-badge {
    padding: 6px 12px;
    border-radius: 12px;
    font-size: 14px;
    font-weight: 600;
    text-transform: capitalize;
}

.free {
    background-color: #C8E6C9;
    color: #2E7D32;
}

.pending {
    background-color: #FFE082;
    color: #F57C00;
}

.accepted {
    background-color: #C8E6C9;
    color: #2E7D32;
}

.denied {
    background-color: #FFCDD2;
    color: #C62828;
}

/* BODY */
.request-card-body {
    display: flex;
    flex-direction: column;
    gap: 8px;
    color: #253D2C;
    margin-bottom: 12px;
}

.request-card-body p {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
    line-height: 1.5;
}

.request-card-body strong {
    font-weight: 600;
}

.request-date {
    font-size: 13px;
    color: #2E6F40;
}

/* ACTIONS */
.request-actions {
    display: flex;
    gap: 8px;
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid #E8F5E9;
}

.btn-accept {
    padding: 8px 16px;
    border: none;
    border-radius: 20px;
    cursor: pointer;
    font-weight: 600;
    font-size: 14px;
    color: white;
    background-color: #253D2C;
    transition: all 0.2s ease;
}

.btn-accept:hover {
    background-color: #2E6F40;
}

.no-requests {
    text-align: center;
    padding: 40px 20px;
    color: #68BA7F;
    font-size: 16px;
}

.no-requests p {
    margin: 0;
    font-weight: 600;
}

/* Mobile responsive styles for cards */
@media (max-width: 768px) {
    .request-list {
        max-height: none;
        padding-bottom: 20px;
    }

    .request-card {
        padding: 14px;
    }

    .request-card-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 10px;
    }

    .student-info {
        width: 100%;
    }

    .request-card-header h3 {
        font-size: 18px;
    }

    .request-status-badge {
        align-self: flex-start;
    }

    .request-card-body p {
        font-size: 14px;
    }
}

@media (max-width: 480px) {
    .request-card {
        padding: 12px;
    }

    .student-img {
        width: 40px;
        height: 40px;
    }

    .request-card-header h3 {
        font-size: 16px;
    }

    .request-status-badge {
        padding: 4px 10px;
        font-size: 12px;
    }

    .request-card-body p {
        font-size: 13px;
    }

    .request-date {
        font-size: 12px;
    }

    .no-requests {
        padding: 30px 15px;
        font-size: 14px;
    }
}
</style>