<template>
    <div class="field">
        <label for="availability">Availability</label>
        
        <!-- Days Selection -->
        <div class="days-selection">
            <label class="days-label">Days of Week</label>
            <div class="days-checkboxes">
                <label 
                    v-for="day in daysOfWeek" 
                    :key="day.value"
                    class="day-checkbox"
                    :class="{ active: selectedDays.includes(day.value) }"
                >
                    <input
                        type="checkbox"
                        :value="day.value"
                        :checked="selectedDays.includes(day.value)"
                        @change="handleDayChange(day.value, $event)"
                        class="checkbox-input"
                    />
                    <span class="checkbox-label">{{ day.label }}</span>
                </label>
            </div>
        </div>

        <!-- Time Range -->
        <div class="time-range-container">
            <div class="time-input-group">
                <label for="start-time" class="time-label">Start Time</label>
                <input
                    id="start-time"
                    type="time"
                    :value="startTime"
                    @change="handleStartTimeChange"
                    class="time-input"
                />
            </div>
            <div class="time-separator">–</div>
            <div class="time-input-group">
                <label for="end-time" class="time-label">End Time</label>
                <input
                    id="end-time"
                    type="time"
                    :value="endTime"
                    @change="handleEndTimeChange"
                    class="time-input"
                />
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue';

const props = defineProps({
    modelValue: {
        type: String,
        default: ''
    }
});

const emit = defineEmits(['update:modelValue']);

// Days of the week
const daysOfWeek = [
    { value: 'Mon', label: 'Mon' },
    { value: 'Tue', label: 'Tue' },
    { value: 'Wed', label: 'Wed' },
    { value: 'Thu', label: 'Thu' },
    { value: 'Fri', label: 'Fri' },
    { value: 'Sat', label: 'Sat' },
    { value: 'Sun', label: 'Sun' }
];

// Parse the modelValue to extract days, start and end times
// Format: "Mon,Wed:09:00-17:00" or "09:00-17:00" (backward compatible)
const parseAvailability = (value) => {
    if (!value || value === '') {
        return { days: [], start: '', end: '' };
    }
    
    // Check if format includes days (contains colon before time)
    if (value.includes(':') && value.match(/^[A-Za-z,]+:/)) {
        const [daysPart, timePart] = value.split(':');
        const days = daysPart.split(',').filter(d => d.trim() !== '');
        const timeParts = timePart.split('-');
        if (timeParts.length === 2) {
            return {
                days: days,
                start: timeParts[0].trim(),
                end: timeParts[1].trim()
            };
        }
    } else {
        // Backward compatible: just time range
        const parts = value.split('-');
        if (parts.length === 2) {
            return {
                days: [],
                start: parts[0].trim(),
                end: parts[1].trim()
            };
        }
    }
    
    return { days: [], start: '', end: '' };
};

const availability = computed(() => parseAvailability(props.modelValue));
const selectedDays = ref([...availability.value.days]);
const startTime = ref(availability.value.start);
const endTime = ref(availability.value.end);

// Watch for external changes to modelValue
watch(() => props.modelValue, (newValue) => {
    const parsed = parseAvailability(newValue);
    selectedDays.value = [...parsed.days];
    startTime.value = parsed.start;
    endTime.value = parsed.end;
});

const handleDayChange = (day, event) => {
    if (event.target.checked) {
        if (!selectedDays.value.includes(day)) {
            selectedDays.value.push(day);
        }
    } else {
        selectedDays.value = selectedDays.value.filter(d => d !== day);
    }
    updateModelValue();
};

const handleStartTimeChange = (event) => {
    startTime.value = event.target.value;
    updateModelValue();
};

const handleEndTimeChange = (event) => {
    endTime.value = event.target.value;
    updateModelValue();
};

const updateModelValue = () => {
    const daysStr = selectedDays.value.length > 0 ? selectedDays.value.join(',') + ':' : '';
    
    if (startTime.value && endTime.value) {
        emit('update:modelValue', `${daysStr}${startTime.value}-${endTime.value}`);
    } else if (startTime.value || endTime.value) {
        emit('update:modelValue', `${daysStr}${startTime.value || ''}-${endTime.value || ''}`);
    } else if (selectedDays.value.length > 0) {
        emit('update:modelValue', `${daysStr}`);
    } else {
        emit('update:modelValue', '');
    }
};
</script>

<style scoped>
.field {
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 400px;
}

label {
    font-weight: 600;
    color: #253D2C;
    font-size: 20px;
}

.time-range-container {
    display: flex;
    align-items: flex-end;
    gap: 12px;
    width: 100%;
}

.time-input-group {
    display: flex;
    flex-direction: column;
    gap: 6px;
    flex: 1;
}

.time-label {
    font-size: 14px;
    font-weight: 500;
    color: #666;
}

.time-input {
    width: 100%;
    padding: 10px;
    border-radius: 4px;
    border: 1px solid #ccc;
    font-size: 16px;
    font-family: inherit;
    background-color: white;
    cursor: pointer;
    transition: border-color 0.2s ease;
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
    padding-bottom: 8px;
    align-self: flex-end;
}

/* Style for time input picker (works on most modern browsers) */
.time-input::-webkit-calendar-picker-indicator {
    cursor: pointer;
    opacity: 0.7;
    filter: invert(0.3);
}

.time-input::-webkit-calendar-picker-indicator:hover {
    opacity: 1;
}

.days-selection {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 12px;
}

.days-label {
    font-size: 14px;
    font-weight: 500;
    color: #666;
}

.days-checkboxes {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.day-checkbox {
    display: flex;
    align-items: center;
    padding: 8px 12px;
    border: 2px solid #ccc;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.2s ease;
    background-color: white;
    user-select: none;
}

.day-checkbox:hover {
    border-color: #253D2C;
    background-color: #F5F9F1;
}

.day-checkbox.active {
    border-color: #253D2C;
    background-color: #253D2C;
    color: white;
}

.checkbox-input {
    display: none;
}

.checkbox-label {
    font-size: 14px;
    font-weight: 500;
    pointer-events: none;
}

.day-checkbox.active .checkbox-label {
    color: white;
}
</style>

