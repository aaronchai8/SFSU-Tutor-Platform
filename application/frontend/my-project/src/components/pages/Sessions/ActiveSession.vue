<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useAuth } from '../../../composables/useAuth.js';
import { useSessions } from '../../../composables/useSessions.js';
import { useMessages } from '../../../composables/useMessages.js';

// Auth
const { user } = useAuth();
const isTutor = computed(() => user.value?.role === 'Tutor');

// Sessions
const {
  activeSessions: sessions,
  activeLoading: isLoading,
  activeError: error,
  fetchActiveSessions
} = useSessions();

// Messages
const {
  messages,
  messagesLoading,
  messagesError,
  fetchMessages,
  sendMessage,
  resetMessagesState
} = useMessages();

// ==========================================================
// STATE
// ==========================================================
const searchQuery = ref('');
const selectedRole = ref('all');
const selectedSessionType = ref('all');
const selectedWeekday = ref('all');
const sortOrder = ref('upcoming');
const selectedSession = ref(null);
const newMessageContent = ref('');

// Prevent non-tutors from ever being in tutor view
watch(
  () => user.value,
  (u) => {
    if (u && u.role !== 'Tutor' && selectedRole.value === 'tutor') {
      selectedRole.value = 'all';
    }
  },
  { immediate: true }
);

const availableWeekdays = [
  { label: 'All Days', value: 'all' },
  { label: 'Monday', value: 'Mon' },
  { label: 'Tuesday', value: 'Tue' },
  { label: 'Wednesday', value: 'Wed' },
  { label: 'Thursday', value: 'Thu' },
  { label: 'Friday', value: 'Fri' },
  { label: 'Saturday', value: 'Sat' },
  { label: 'Sunday', value: 'Sun' }
];

// ==========================================================
// FETCH
// ==========================================================
const fetchSessions = async () => {
  selectedSession.value = null;

  const params = {};
  if (selectedRole.value !== 'all') params.role = selectedRole.value;
  if (searchQuery.value) params.q = searchQuery.value;
  if (selectedSessionType.value !== 'all')
    params.session_type = selectedSessionType.value;
  if (selectedWeekday.value !== 'all')
    params.weekday = selectedWeekday.value;

  await fetchActiveSessions(params);
};

// ==========================================================
// COMPUTED
// ==========================================================
const filteredSessions = computed(() => {
  if (!user.value) return [];

  const today = new Date();
  const currentUserId = user.value.user_id;

  let mapped = sessions.value.map((s) => {
    const [startStr] = s.date_range.split(' - ');
    const start = new Date(startStr);
    const role = s.tutor.id === currentUserId ? 'tutor' : 'student';

    return {
      ...s,
      role_of_current_user: role,
      other_party: getOtherParty(s, role),
      isActive: start <= today,
      isUpcoming: start > today
    };
  });

  mapped =
    sortOrder.value === 'upcoming'
      ? mapped.filter((s) => s.isUpcoming)
      : mapped.filter((s) => s.isActive);

  mapped.sort((a, b) => {
    const aDate = new Date(a.date_range.split(' - ')[0]);
    const bDate = new Date(b.date_range.split(' - ')[0]);
    return aDate - bDate;
  });

  if (
    selectedSession.value &&
    !mapped.find((s) => s.id === selectedSession.value.id)
  ) {
    selectedSession.value = null;
  }

  return mapped;
});

// ==========================================================
// LIFECYCLE
// ==========================================================
onMounted(fetchSessions);

watch(
  [selectedRole, selectedSessionType, selectedWeekday, searchQuery],
  fetchSessions
);

// ==========================================================
// HELPERS
// ==========================================================
const getOtherParty = (session, role) => {
  const other = role === 'student' ? session.tutor : session.student;
  return {
    id: other.id,
    name: other.name,
    email: other.email,
    image: other.image
  };
};

// ==========================================================
// MESSAGING
// ==========================================================
const selectSession = (session) => {
  selectedSession.value = session;
  session ? fetchMessages(session.id) : resetMessagesState();
};

const handleSendMessage = async () => {
  if (!selectedSession.value || !newMessageContent.value.trim()) return;

  const result = await sendMessage(
    selectedSession.value.id,
    newMessageContent.value.trim()
  );

  if (result.success) newMessageContent.value = '';
  else alert(messagesError.value);
};

const canSendMessage = computed(() => {
  if (!user.value || !selectedSession.value) return false;
  const hasSent = messages.value.some(
    (m) => m.sender_id === user.value.user_id
  );
  return !hasSent && messages.value.length < 2;
});
</script>

<template>
  <div class="student-dashboard">
    <div class="dashboard-container">
      <div class="main-content">
        <div class="page-wrapper">
          <div class="active-sessions-page">
            <div class="page-header">
              <h1>Active & Upcoming Sessions</h1>
              <p class="subtitle">View your scheduled sessions</p>
            </div>

            <div class="filters-section">
              <div class="search-box">
                <input
                  v-model="searchQuery"
                  type="text"
                  placeholder="Search by name, subject, or professor"
                />
              </div>

              <div class="filter-controls">
                <div class="filter-toggle">
                  <button
                    class="filter-btn"
                    :class="{ active: selectedRole === 'all' }"
                    @click="selectedRole = 'all'"
                  >
                    All
                  </button>

                  <button
                    v-if="isTutor"
                    class="filter-btn"
                    :class="{ active: selectedRole === 'tutor' }"
                    @click="selectedRole = 'tutor'"
                  >
                    Tutor View
                  </button>

                  <button
                    class="filter-btn"
                    :class="{ active: selectedRole === 'student' }"
                    @click="selectedRole = 'student'"
                  >
                    Student View
                  </button>
                </div>

                <select v-model="selectedSessionType" class="type-select">
                  <option value="all">All Types</option>
                  <option value="In-Person">In-Person</option>
                  <option value="Zoom">Zoom</option>
                </select>

                <select v-model="selectedWeekday" class="day-select">
                  <option
                    v-for="day in availableWeekdays"
                    :key="day.value"
                    :value="day.value"
                  >
                    {{ day.label }}
                  </option>
                </select>

                <div class="sort-toggle">
                  <button
                    class="sort-btn"
                    :class="{ active: sortOrder === 'upcoming' }"
                    @click="sortOrder = 'upcoming'"
                  >
                    Upcoming
                  </button>

                  <button
                    class="sort-btn"
                    :class="{ active: sortOrder === 'active' }"
                    @click="sortOrder = 'active'"
                  >
                    Active
                  </button>
                </div>
              </div>
            </div>

            <!-- rest of template unchanged -->
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.active-sessions-page {
  height: calc(90vh - 80px);
  padding-left: 16px;
}

.page-header {
  margin-bottom: 16px;
}

.page-header h1 {
  color: #253D2C;
  font-size: 32px;
  font-weight: 800;
}

.subtitle {
  color: #667770;
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.filters-section {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.search-box input {
  width: 95%;
  padding: 14px 18px;
  border: 2px solid #E8F5E9;
  border-radius: 10px;
  font-size: 15px;
  outline: none;
  transition: border-color 0.2s ease;
}

.search-box input:focus {
  border-color: #253D2C;
}

.search-box input::placeholder {
  color: #9CA3AF;
}

.filter-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.filter-toggle,
.sort-toggle {
  display: flex;
  gap: 4px;
  background-color: #F5F9F1;
  border-radius: 8px;
  padding: 4px;
}

.filter-btn,
.sort-btn {
  padding: 8px 16px;
  background-color: transparent;
  color: #253D2C;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.2s ease;
}

.filter-btn.active,
.sort-btn.active {
  background-color: #253D2C;
  color: white;
}

.filter-btn:hover:not(.active),
.sort-btn:hover:not(.active) {
  background-color: #E8F5E9;
}

.type-select,
.day-select {
  padding: 10px 16px;
  border: 2px solid #E8F5E9;
  border-radius: 8px;
  background-color: white;
  color: #253D2C;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  outline: none;
  transition: border-color 0.2s ease;
}

.type-select:focus,
.day-select:focus {
  border-color: #253D2C;
}

.active-sessions-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
}

.active-sessions-grid.detail-open {
  grid-template-columns: 2fr 1fr;
}

.sessions-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.session-card {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.2s ease;
  cursor: pointer;
  border: 2px solid transparent;
}

.session-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}

.session-card.selected {
  border-color: #253D2C;
  background-color: #F5F9F1;
}

.session-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #E8F5E9;
}

.other-party-info {
  display: flex;
  align-items: center;
  gap: 14px;
}

.user-img {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  object-fit: cover;
}

.user-details h3 {
  color: #253D2C;
  font-size: 18px;
  font-weight: 700;
}

.session-type-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
}

.session-type-badge.zoom {
  background-color: #E3F2FD;
  color: #1565C0;
}

.session-type-badge.inperson {
  background-color: #E8F5E9;
  color: #2E7D32;
}

.session-body {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px 20px;
}

.info-row {
  font-size: 15px;
  display: flex;
  gap: 8px;
}

.info-row .label {
  font-weight: 600;
  color: #667770;
}

.info-row .value {
  color: #253D2C;
}

.info-row p {
  font-weight: 600;
}

.no-sessions {
  text-align: center;
  padding: 50px;
  color: #667770;
  font-size: 18px;
  grid-column: 1 / -1;
  font-weight: 600;
}

.detail-panel {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  position: sticky;
  top: 30px;
  height: fit-content;
}

.detail-header-info {
  text-align: center;
  padding-bottom: 20px;
  border-bottom: 1px solid #E8F5E9;
}

.detail-user-img {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
}

.detail-header-info h2 {
  font-size: 22px;
  font-weight: 700;
  color: #253D2C;
}

.detail-email {
  color: #667770;
  font-size: 14px;
  font-weight: 600;
}

.detail-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.detail-notes .label {
  display: block;
  font-weight: 600;
}

.detail-notes .value {
  color: #253D2C;
  font-weight: 600;
  line-height: 1.5;
}

.messaging-section {
  padding-top: 20px;
  border-top: 1px solid #E8F5E9;
  margin-top: 20px;
}

.messaging-header {
  font-size: 20px;
  font-weight: 700;
  color: #253D2C;
}

.message-history {
  height: 200px;
  overflow-y: auto;
  padding: 10px;
  background-color: #fcfcfc;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.loading-messages,
.error-messages,
.no-messages-yet {
  text-align: center;
  color: #667770;
  font-style: italic;
  padding: 10px 0;
}

.error-messages {
  color: #C62828;
  font-weight: 600;
}

.message-item-wrapper {
  display: flex;
  width: 100%;
}

.message-item {
  max-width: 80%;
  padding: 10px 14px;
  border-radius: 18px;
  word-wrap: break-word;
  font-size: 14px;
  line-height: 1.4;
  position: relative;
  display: flex;
  flex-direction: column;
}

.message-item .message-content {
  margin: 0;
  padding-bottom: 5px;
}

.message-item .message-time {
  font-size: 10px;
  align-self: flex-end;
}

/* Default (OTHER PARTY) → RIGHT SIDE */
.message-item-wrapper {
  justify-content: flex-end;
}

.message-item {
  background-color: #E8F5E9;
  color: #253D2C;
  border-bottom-left-radius: 18px;
  border-bottom-right-radius: 4px;
  margin-left: auto;
}

.message-item .message-time {
  color: rgba(37, 61, 44, 0.6);
}

/* CURRENT USER (sent-by-me) → LEFT SIDE */
.message-item-wrapper.sent-by-me {
  justify-content: flex-start;
}

.message-item.sent-by-me {
  background-color: #253D2C;
  color: white;
  border-bottom-left-radius: 4px;
  border-bottom-right-radius: 18px;
}

.message-item-wrapper:has(.sent-by-me) {
  justify-content: flex-start;
}

.message-item.sent-by-me {
  margin-left: 0;
  margin-right: auto;
}

.message-input-area {
  display: flex;
  gap: 10px;
}

.message-input-area input {
  flex: 1;
  padding: 10px 14px;
  border: 2px solid #E8F5E9;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s ease;
}

.message-input-area input:focus {
  border-color: #253D2C;
}

.message-input-area button {
  padding: 10px 16px;
  background-color: #253D2C;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.message-input-area button:hover:not(:disabled) {
  background-color: #385E43;
}

.message-input-area button:disabled,
.message-input-area .disabled-btn {
  background-color: #aeb8b2;
  cursor: not-allowed;
}

.limit-warning {
  margin-top: 10px;
  font-size: 13px;
  color: #C62828;
  background-color: #FFEBEE;
  padding: 8px;
  border-radius: 6px;
  text-align: center;
  font-weight: 500;
}

.main-content {
  flex: 1;
  overflow-x: hidden;
}


</style>
