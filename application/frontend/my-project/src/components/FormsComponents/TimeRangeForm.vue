<template>
  <div class="field">
    <label>Availability</label>

    <div class="days-input-container">
      <label class="days-label">Days of Week</label>

      <div class="days-dropdown-wrapper" ref="dropdownRef">
        <div class="days-input-wrapper">
          <input
            type="text"
            class="days-input"
            readonly
            :value="daysInput"
            placeholder="Select Days"
            @click="showDropdown = true"
          />
          <span
            class="dropdown-arrow"
            :class="{ open: showDropdown }"
            @click.stop="showDropdown = !showDropdown"
          >
            ▼
          </span>
        </div>

        <div v-if="showDropdown" class="days-dropdown">
          <div
            v-for="day in daysOfWeek"
            :key="day.value"
            class="dropdown-option"
            :class="{ selected: isDaySelected(day.value) }"
            @click="toggleDaySelection(day.value)"
          >
            <span class="checkbox-icon">
              {{ isDaySelected(day.value) ? '✓' : '' }}
            </span>
            {{ day.label }}
          </div>
        </div>
      </div>

      <div v-if="selectedDays.length" class="selected-days-display">
        <span
          v-for="day in selectedDays"
          :key="day"
          class="selected-day-tag"
          @click="removeDay(day)"
        >
          {{ day }} ×
        </span>
      </div>
    </div>

    <div class="time-range-container">
      <div class="time-input-group">
        <label class="time-label">Start Time</label>
        <input
          type="time"
          class="time-input"
          v-model="startTime"
          @change="emitSchedule"
        />
      </div>

      <span class="time-separator">–</span>

      <div class="time-input-group">
        <label class="time-label">End Time</label>
        <input
          type="time"
          class="time-input"
          v-model="endTime"
          @change="emitSchedule"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(['update:modelValue']);

const daysOfWeek = [
  { value: 'Mon', label: 'Monday' },
  { value: 'Tue', label: 'Tuesday' },
  { value: 'Wed', label: 'Wednesday' },
  { value: 'Thu', label: 'Thursday' },
  { value: 'Fri', label: 'Friday' },
  { value: 'Sat', label: 'Saturday' },
  { value: 'Sun', label: 'Sunday' }
];

const dropdownRef = ref(null);
const showDropdown = ref(false);
const selectedDays = ref([]);
const startTime = ref('');
const endTime = ref('');

const daysInput = computed(() => selectedDays.value.join(', '));

watch(
  () => props.modelValue,
  (val) => {
    if (!Array.isArray(val) || !val.length) return;
    selectedDays.value = val.map(v => v.weekday);
    startTime.value = val[0]?.start_time || '';
    endTime.value = val[0]?.end_time || '';
  },
  { immediate: true }
);

const isDaySelected = (day) =>
  selectedDays.value.includes(day);

const toggleDaySelection = (day) => {
  if (isDaySelected(day)) {
    selectedDays.value = selectedDays.value.filter(d => d !== day);
  } else {
    selectedDays.value.push(day);
  }
  emitSchedule();
};

const removeDay = (day) => {
  selectedDays.value = selectedDays.value.filter(d => d !== day);
  emitSchedule();
};

const emitSchedule = () => {
  if (!startTime.value || !endTime.value || !selectedDays.value.length) {
    emit('update:modelValue', []);
    return;
  }

  emit(
    'update:modelValue',
    selectedDays.value.map(day => ({
      weekday: day,
      start_time: startTime.value,
      end_time: endTime.value
    }))
  );
};

const handleClickOutside = (event) => {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
    showDropdown.value = false;
  }
};

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 100%;
}

label {
  font-weight: 600;
  color: #253D2C;
  font-size: 15px;
}

.days-label,
.time-label {
  font-size: 14px;
  font-weight: 600;
  color: #253D2C;
}

.days-input-container {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.days-dropdown-wrapper {
  position: relative;
}

.days-input-wrapper {
  position: relative;
  cursor: pointer;
}

.days-input {
  width: 560px;
  padding: 10px 36px 10px 12px;
  border: 1px solid #ccc;
  border-radius: 6px;
  background-color: #fff;
  font-size: 14px;
  cursor: pointer;
}

.days-input:hover {
  border-color: #253D2C;
}

.days-input:focus {
  outline: none;
  border-color: #253D2C;
  box-shadow: 0 0 0 2px rgba(37, 61, 44, 0.1);
}

.dropdown-arrow {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 11px;
  color: #555;
  transition: transform 0.2s ease;
}

.dropdown-arrow.open {
  transform: translateY(-50%) rotate(180deg);
}

.days-dropdown {
  position: absolute;
  top: calc(100% + 6px);
  width: 100%;
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.12);
  z-index: 20;
  overflow: hidden;
}

.dropdown-option {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  cursor: pointer;
  font-size: 14px;
}

.dropdown-option:hover {
  background-color: #F5F9F1;
}

.dropdown-option.selected {
  background-color: #E8F5E9;
  font-weight: 600;
}

.checkbox-icon {
  width: 18px;
  text-align: center;
  color: #253D2C;
  font-weight: bold;
}

.selected-days-display {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 6px;
}

.selected-day-tag {
  padding: 4px 10px;
  background-color: #253D2C;
  color: white;
  border-radius: 14px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.selected-day-tag:hover {
  background-color: #2E6F40;
}

.time-range-container {
  display: flex;
  align-items: flex-end;
  gap: 12px;
}

.time-input-group {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.time-input {
  padding: 9px 10px;
  border-radius: 6px;
  border: 1px solid #ccc;
  font-size: 14px;
  cursor: pointer;
}

.time-input:hover {
  border-color: #253D2C;
}

.time-input:focus {
  outline: none;
  border-color: #253D2C;
  box-shadow: 0 0 0 2px rgba(37, 61, 44, 0.1);
}

.time-separator {
  font-size: 18px;
  font-weight: 600;
  color: #253D2C;
  padding-bottom: 4px;
}
</style>
