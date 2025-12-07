<script setup>
import { ref } from 'vue';

const props = defineProps({
    requests: {
        type: Array,
        default: () => []
    }
});

const filterStatus = ref('all');

const filteredRequests = () => {
    if (filterStatus.value === 'all') {
        return props.requests;
    }
    return props.requests.filter(req => req.status === filterStatus.value);
};

const emit = defineEmits(['request-action']);

const handleAction = (request, action) => {
    emit('request-action', { request, action });
};

const statusUpdate = (requestId, newStatus) => {
    const req = props.requests.find(r => r.id === requestId);
    if (req) {
        req.status = newStatus;
    }
};

</script>

<template>
    <div class="request-section">
        <div class="request-header">
            <h2>Request</h2>
            <div class="filter-controls">
                <div class="filter-toggle">
                    <button 
                        class="filter-btn"
                        :class="{ active: filterStatus === 'all' }"
                        @click="filterStatus = 'all'"
                    >
                        All
                    </button>
                    <button 
                        class="filter-btn"
                        :class="{ active: filterStatus === 'pending' }"
                        @click="filterStatus = 'pending'"
                    >
                        Pending
                    </button>
                </div>
            </div>
        </div>

        <div class="request-list">
            <div 
                v-for="request in filteredRequests()" 
                :key="request.id"
                class="request-card"
            >
                <!-- HEADER WITH IMAGE -->
                <div class="request-card-header">
                    <div class="student-info">
                        <img class="student-img" :src="request.image || 'https://via.placeholder.com/50'" alt="Student photo" />
                        <h3>{{ request.studentName }}</h3>
                    </div>
                    <span class="request-status-badge" :class="request.status">
                        {{ request.status }}
                    </span>
                </div>

                <div class="request-card-body">
                    <p><strong>Subject:</strong> {{ request.subject }}</p>
                    <p><strong>Message:</strong> {{ request.message }}</p>
                    <p class="request-date">{{ request.date }}</p>
                </div>
                <div v-if="request.status === 'pending'" class="request-actions">
                    <button 
                        class="btn-accept"
                        @click="handleAction(request, 'accept')"
                    >
                        Accept
                    </button>
                    <button 
                        class="btn-deny"
                        @click="handleAction(request, 'deny')"
                    >
                        Deny
                    </button>
                </div>
            </div>
            <div v-if="filteredRequests().length === 0" class="no-requests">
                <p>No requests found</p>
            </div>
        </div>
    </div>
</template>

<style scoped>
.request-section {
    flex: 1;
    padding: 20px;
    background-color: white;
    display: flex;
    flex-direction: column;
    gap: 16px;
    height: calc(100vh - 100px);
}

.request-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 12px;
    border-bottom: 2px solid #253D2C;
}

.request-header h2 {
    color: #253D2C;
    font-size: 24px;
    font-weight: 700;
    margin: 0;
}

.filter-controls {
    display: flex;
    gap: 8px;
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

.request-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
    flex: 1;
    padding-top: 10px;
    overflow-y: auto;
}

.request-card {
    background-color: #F5F9F1;
    border-radius: 8px;
    padding: 16px;
    border: 1px solid #E8F5E9;
    transition: all 0.2s ease;
}

.request-card:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    transform: translateY(-2px);
}

/* HEADER WITH IMAGE */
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

.request-status-badge.pending {
    background-color: #FFE082;
    color: #F57C00;
}

.request-status-badge.accepted {
    background-color: #C8E6C9;
    color: #2E7D32;
}

.request-status-badge.denied {
    background-color: #FFCDD2;
    color: #C62828;
}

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

.request-actions {
    display: flex;
    gap: 8px;
    margin-top: 12px;
    padding-top: 12px;
    border-top: 1px solid #E8F5E9;
}

.btn-accept,
.btn-deny {
    padding: 8px 16px;
    border: none;
    border-radius: 20px;
    cursor: pointer;
    font-weight: 600;
    font-size: 14px;
    transition: all 0.2s ease;
}

.btn-accept {
    background-color: #253D2C;
    color: white;
}

.btn-accept:hover {
    background-color: #2E6F40;
}

.btn-deny {
    background-color: #F5F9F1;
    color: #253D2C;
    border: 2px solid #253D2C;
}

.btn-deny:hover {
    background-color: #E8F5E9;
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
</style>
