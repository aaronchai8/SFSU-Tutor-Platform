<script setup>
const props = defineProps({
    tutor: {
        type: Object,
        required: true
    }
})
</script>

<template>
    <div class="profile-page">
        <div class="main-content-wrapper">
            <div class="left-column">

                <div class="card tutor-info">
                    <h2 class="card-title">Tutor</h2>
                    <h3>{{ tutor.name }}</h3>
                    <p><strong>Email:</strong> {{ tutor.email }}</p>
                </div>

                <div class="card post-info">
                    <h2 class="card-title">Post Details</h2>
                    <p><strong>Class:</strong> {{ tutor.subject }}</p>
                    <p><strong>Schedule:</strong> {{ tutor.schedule }}</p>
                    <p><strong>Professor:</strong> {{ tutor.professor }}</p>
                    <p v-if="tutor.notes"><strong>Notes:</strong> {{ tutor.notes }}</p>
                    <button class="submit-btn" disabled>Submit Request</button>
                </div>
            </div>

            <div class="right-column">
                <h2>Messages with Tutor</h2>
                <div class="no-messages">No messages with this tutor</div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.profile-page {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.main-content-wrapper {
    display: flex;
    gap: 20px;
}

.left-column {
    flex: 3;
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.right-column {
    flex: 1;
    background-color: #F5F9F1;
    padding: 16px;
    border-radius: 8px;
    min-height: calc(100vh - 80px);
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
}

.right-column h2 {
    color: #253D2C;
    font-size: 20px;
    margin-bottom: 12px;
}

.no-messages {
    color: #253D2C;
    font-size: 16px;
}

.card {
    background-color: #253D2C;
    color: #CFFFDC;
    border-radius: 8px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-left: 240px;
    margin-top: 50px;
    max-width: 500px;
    word-wrap: break-word;
}

.card-title {
    font-size: 20px;
    font-weight: 700;
    margin-bottom: 8px;
    border-bottom: 2px solid currentColor;
    padding-bottom: 4px;
}

.tutor-info {
    background-color: #68BA7F;
    color: #253D2C;
}

.post-info {
    background-color: #253D2C;
    color: #CFFFDC;
}

.submit-btn {
    background-color: #68BA7F;
    color: #253D2C;
    border: none;
    padding: 12px 20px;
    border-radius: 6px;
    font-weight: 700;
    cursor: not-allowed;
    align-self: flex-start;
    margin-top: 12px;
}
</style>
