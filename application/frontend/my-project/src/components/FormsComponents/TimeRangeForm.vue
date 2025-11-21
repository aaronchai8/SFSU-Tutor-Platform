<template>
    <div class="field">
        <label for="availability">Availability</label>
        
        <!-- Days Selection -->
        <div class="days-selection">
            <label class="days-label">Days of Week</label>
            <div class="days-checkboxes">
                <div 
                    v-for="day in daysOfWeek" 
                    :key="day.value"
                    class="day-checkbox"
                    :class="{ active: selectedDays.includes(day.value) }"
                    @click="toggleDay(day.value)"
                >
                    <span class="checkbox-label">{{ day.label }}</span>
                </div>
            </div>
        </div>

        <!-- Selection Summary -->
        <div v-if="selectedDays.length > 0 || startTime || endTime" class="selection-summary">
            <h3 class="summary-title">Your Selection</h3>
            
            <div v-if="selectedDays.length > 0" class="summary-section">
                <label class="summary-label">Selected Days:</label>
                <div class="selected-days-tags">
                    <span 
                        v-for="day in selectedDays" 
                        :key="day"
                        class="day-tag"
                    >
                        {{ day }}
                    </span>
                </div>
            </div>

            <div v-if="startTime && endTime" class="summary-section">
                <label class="summary-label">Time Range:</label>
                <div class="time-display">
                    {{ formatTime(startTime) }} - {{ formatTime(endTime) }}
                </div>
            </div>

            <div v-else-if="startTime || endTime" class="summary-section">
                <label class="summary-label">Time Range:</label>
                <div class="time-display incomplete">
                    ⚠️ Please select both start and end times
                </div>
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

// Format time for display (24h to 12h format)
const formatTime = (time) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
};

// Parse the modelValue to extract days, start and end times
// Format: "Mon,Wed:09:00-17:00" or "Mon,Wed,Fri" or "09:00-17:00" (backward compatible)
const parseAvailability = (value) => {
    if (!value || value === '') {
        return { days: [], start: '', end: '' };
    }
    
    let days = [];
    let start = '';
    let end = '';
    
    // Check for colon separator between days and time
    if (value.includes(':')) {
        const parts = value.split(':');
        const daysPart = parts[0];
        // Join remaining parts in case time somehow has colon (though HH:mm format is handled by split)
        // Actually for HH:mm, split(':') would split the time too. 
        // Example: Mon:09:00-17:00 -> parts=["Mon", "09", "00-17", "00"]
        // We need to be careful.
        
        // Better approach: Find first colon that separates days from time
        // Days part usually doesn't have numbers. Time part starts with numbers.
        // But let's stick to the previous logic but relaxed.
        
        // If we assume days don't contain colon, and time might.
        // But wait, "09:00" contains colon.
        // "Mon,Wed:09:00-17:00"
        // split(':') -> ["Mon,Wed", "09", "00-17", "00"]
        
        // We should find the index of the first colon that is likely the separator.
        // The separator colon usually follows letters and precedes numbers.
        
        // Let's use a regex to find the separator colon
        const match = value.match(/^([A-Za-z,]+):/);
        if (match) {
            const daysPart = match[1];
            const timePart = value.substring(match[0].length);
            
            days = daysPart.split(',').filter(d => d.trim() !== '');
            
            if (timePart && timePart.includes('-')) {
                const timeParts = timePart.split('-');
                if (timeParts.length >= 2) {
                    start = timeParts[0].trim();
                    end = timeParts[1].trim();
                }
            }
        } else {
            // Maybe it's just days?
             if (!value.includes('-') && !value.match(/\d/)) {
                 days = value.split(',').filter(d => d.trim() !== '');
             }
        }
    } else {
        // No colon
        if (value.includes('-') && value.match(/\d/)) {
            // Likely just time range: 09:00-17:00
            const parts = value.split('-');
            if (parts.length >= 2) {
                start = parts[0].trim();
                end = parts[1].trim();
            }
        } else {
            // Likely just days: Mon,Wed,Fri
            if (!value.match(/\d/)) {
                days = value.split(',').filter(d => d.trim() !== '');
            }
        }
    }
    
    return { days, start, end };
};

const availability = computed(() => parseAvailability(props.modelValue));
const selectedDays = ref([...availability.value.days]);
const startTime = ref(availability.value.start);
const endTime = ref(availability.value.end);

// Watch for external changes to modelValue
watch(() => props.modelValue, (newValue) => {
    const parsed = parseAvailability(newValue);
    
    // Only update if different to avoid unnecessary updates/resets
    if (JSON.stringify(selectedDays.value) !== JSON.stringify(parsed.days)) {
        selectedDays.value = [...parsed.days];
    }
    if (startTime.value !== parsed.start) {
        startTime.value = parsed.start;
    }
    if (endTime.value !== parsed.end) {
        endTime.value = parsed.end;
    }
});

const toggleDay = (day) => {
    if (selectedDays.value.includes(day)) {
        selectedDays.value = selectedDays.value.filter(d => d !== day);
    } else {
        selectedDays.value.push(day);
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
    if (startTime.value && endTime.value) {
        // Both times are set
        const daysStr = selectedDays.value.length > 0 ? selectedDays.value.join(',') + ':' : '';
        emit('update:modelValue', `${daysStr}${startTime.value}-${endTime.value}`);
    } else if (selectedDays.value.length > 0 && !startTime.value && !endTime.value) {
        // Only days selected, no times
        emit('update:modelValue', selectedDays.value.join(','));
    } else if (selectedDays.value.length > 0 && (startTime.value || endTime.value)) {
        // Days selected with partial time - emit with colon format
        const daysStr = selectedDays.value.join(',') + ':';
        emit('update:modelValue', `${daysStr}${startTime.value || ''}-${endTime.value || ''}`);
    } else if (!selectedDays.value.length && (startTime.value || endTime.value)) {
        // No days, but has time
        emit('update:modelValue', `${startTime.value || ''}-${endTime.value || ''}`);
    } else {
        // Nothing selected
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

/* Selection Summary */
.selection-summary {
    background: linear-gradient(135deg, #E8F5E9 0%, #F5F9F1 100%);
    border: 2px solid #253D2C;
    border-radius: 12px;
    padding: 16px 20px;
    margin: 16px 0;
    box-shadow: 0 2px 8px rgba(37, 61, 44, 0.1);
}

.summary-title {
    color: #253D2C;
    font-size: 18px;
    font-weight: 700;
    margin: 0 0 12px 0;
    padding-bottom: 8px;
    border-bottom: 2px solid #253D2C;
}

.summary-section {
    margin-bottom: 12px;
}

.summary-section:last-child {
    margin-bottom: 0;
}

.summary-label {
    display: block;
    font-size: 14px;
    font-weight: 600;
    color: #253D2C;
    margin-bottom: 8px;
}

.selected-days-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.day-tag {
    display: inline-block;
    padding: 8px 16px;
    background-color: #253D2C;
    color: white;
    border-radius: 20px;
    font-size: 14px;
    font-weight: 600;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    transition: transform 0.2s ease;
}

.day-tag:hover {
    transform: scale(1.05);
}

.time-display {
    font-size: 16px;
    font-weight: 600;
    color: #253D2C;
    padding: 8px 12px;
    background-color: white;
    border-radius: 6px;
    border: 1px solid #253D2C;
    display: inline-block;
}

.time-display.incomplete {
    color: #F57C00;
    border-color: #F57C00;
    background-color: #FFF3E0;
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
    justify-content: center;
    padding: 10px 16px;
    border: 2px solid #ccc;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s ease;
    background-color: white;
    user-select: none;
    min-width: 60px;
}

.day-checkbox:hover {
    border-color: #253D2C;
    background-color: #F5F9F1;
    transform: translateY(-2px);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.day-checkbox.active {
    border-color: #253D2C;
    background-color: #253D2C;
    color: white;
    transform: scale(1.05);
    box-shadow: 0 2px 8px rgba(37, 61, 44, 0.3);
}

.day-checkbox.active:hover {
    background-color: #2E6F40;
    border-color: #2E6F40;
}

.checkbox-label {
    font-size: 14px;
    font-weight: 500;
}

.day-checkbox.active .checkbox-label {
    color: white;
}
</style>

