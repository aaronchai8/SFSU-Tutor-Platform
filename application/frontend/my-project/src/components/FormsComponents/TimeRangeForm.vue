<template>
    <div class="field">
        <label for="availability">Availability</label>
        
        <!-- Days Input with Dropdown -->
        <div class="days-input-container">
            <label for="days-input" class="days-label">Days of Week</label>
            <div class="days-dropdown-wrapper">
                <div class="days-input-wrapper" @click="toggleDropdown">
                    <input
                        id="days-input"
                        type="text"
                        :value="daysInput"
                        @input="handleDaysInput"
                        @focus="showDropdown = true"
                        placeholder="Select days or type to search"
                        class="days-input"
                    />
                    <span class="dropdown-arrow" :class="{ open: showDropdown }">▼</span>
                </div>
                <div v-if="showDropdown" class="days-dropdown" @click.stop>
                    <div 
                        v-for="day in daysOfWeek" 
                        :key="day.value"
                        class="dropdown-option"
                        :class="{ selected: isDaySelected(day.value) }"
                        @click="toggleDaySelection(day.value)"
                    >
                        <span class="checkbox-icon">{{ isDaySelected(day.value) ? '✓' : '' }}</span>
                        <span>{{ day.label }}</span>
                    </div>
                </div>
            </div>
            <div v-if="selectedDaysList.length > 0" class="selected-days-display">
                <span 
                    v-for="day in selectedDaysList" 
                    :key="day"
                    class="selected-day-tag"
                    @click="removeDay(day)"
                >
                    {{ day }} ×
                </span>
            </div>
            <p class="days-hint">Click to select days from dropdown or type to search</p>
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
            <span class="time-separator">-</span>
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
import { ref, watch, computed, onMounted, onUnmounted } from 'vue';

const props = defineProps({
    modelValue: {
        type: String,
        default: ''
    }
});

const emit = defineEmits(['update:modelValue']);

// Days of the week options
const daysOfWeek = [
    { value: 'Mon', label: 'Monday' },
    { value: 'Tue', label: 'Tuesday' },
    { value: 'Wed', label: 'Wednesday' },
    { value: 'Thu', label: 'Thursday' },
    { value: 'Fri', label: 'Friday' },
    { value: 'Sat', label: 'Saturday' },
    { value: 'Sun', label: 'Sunday' }
];

const showDropdown = ref(false);
const selectedDaysList = ref([]);

// Parse the modelValue to extract days, start and end times
// Format: "Mon,Wed:09:00-17:00" or "Mon,Wed,Fri" or "09:00-17:00" (backward compatible)
const parseAvailability = (value) => {
    if (!value || value === '') {
        return { days: '', start: '', end: '' };
    }
    
    let days = '';
    let start = '';
    let end = '';
    
    // Check for colon separator between days and time
    if (value.includes(':')) {
        const match = value.match(/^([A-Za-z,\s]+):/);
        if (match) {
            const daysPart = match[1];
            const timePart = value.substring(match[0].length);
            
            days = daysPart.trim();
            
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
                days = value.trim();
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
                days = value.trim();
            }
        }
    }
    
    return { days, start, end };
};

const availability = computed(() => parseAvailability(props.modelValue));
const daysInput = ref(availability.value.days);
const startTime = ref(availability.value.start);
const endTime = ref(availability.value.end);

// Initialize selected days from modelValue
const initializeSelectedDays = () => {
    const parsed = parseAvailability(props.modelValue);
    if (parsed.days) {
        selectedDaysList.value = parsed.days.split(',').map(d => d.trim()).filter(d => d);
        daysInput.value = selectedDaysList.value.join(', ');
    } else {
        selectedDaysList.value = [];
        daysInput.value = '';
    }
};

// Initialize on mount
initializeSelectedDays();

// Watch for external changes to modelValue
watch(() => props.modelValue, (newValue) => {
    const parsed = parseAvailability(newValue);
    
    // Only update if different to avoid unnecessary updates/resets
    if (daysInput.value !== parsed.days) {
        if (parsed.days) {
            selectedDaysList.value = parsed.days.split(',').map(d => d.trim()).filter(d => d);
            daysInput.value = selectedDaysList.value.join(', ');
        } else {
            selectedDaysList.value = [];
            daysInput.value = '';
        }
    }
    if (startTime.value !== parsed.start) {
        startTime.value = parsed.start;
    }
    if (endTime.value !== parsed.end) {
        endTime.value = parsed.end;
    }
});

const toggleDropdown = () => {
    showDropdown.value = !showDropdown.value;
};

const isDaySelected = (day) => {
    return selectedDaysList.value.includes(day);
};

const toggleDaySelection = (day) => {
    if (isDaySelected(day)) {
        selectedDaysList.value = selectedDaysList.value.filter(d => d !== day);
    } else {
        selectedDaysList.value.push(day);
    }
    daysInput.value = selectedDaysList.value.join(', ');
    updateModelValue();
    
    // Close dropdown after selection
    setTimeout(() => {
        showDropdown.value = false;
    }, 200);
};

const removeDay = (day) => {
    selectedDaysList.value = selectedDaysList.value.filter(d => d !== day);
    daysInput.value = selectedDaysList.value.join(', ');
    updateModelValue();
};

const handleDaysInput = (event) => {
    // Allow manual input but also parse it
    const inputValue = event.target.value;
    daysInput.value = inputValue;
    
    // Try to parse comma-separated days
    const days = inputValue.split(',').map(d => d.trim()).filter(d => d);
    const validDays = days.filter(d => daysOfWeek.some(opt => opt.value === d || opt.label.toLowerCase().includes(d.toLowerCase())));
    
    if (validDays.length > 0) {
        selectedDaysList.value = validDays;
    }
    
    updateModelValue();
};

// Close dropdown when clicking outside
const handleClickOutside = (event) => {
    if (!event.target.closest('.days-dropdown-wrapper')) {
        showDropdown.value = false;
    }
};

// Add click outside listener
onMounted(() => {
    document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
    document.removeEventListener('click', handleClickOutside);
});

const handleStartTimeChange = (event) => {
    startTime.value = event.target.value;
    updateModelValue();
};

const handleEndTimeChange = (event) => {
    endTime.value = event.target.value;
    updateModelValue();
};

const updateModelValue = () => {
    const daysStr = selectedDaysList.value.length > 0 
        ? selectedDaysList.value.join(',') 
        : daysInput.value.trim();
    
    if (startTime.value && endTime.value) {
        // Both times are set
        const daysPart = daysStr ? daysStr + ':' : '';
        emit('update:modelValue', `${daysPart}${startTime.value}-${endTime.value}`);
    } else if (daysStr && !startTime.value && !endTime.value) {
        // Only days entered, no times
        emit('update:modelValue', daysStr);
    } else if (daysStr && (startTime.value || endTime.value)) {
        // Days entered with partial time - emit with colon format
        emit('update:modelValue', `${daysStr}:${startTime.value || ''}-${endTime.value || ''}`);
    } else if (!daysStr && (startTime.value || endTime.value)) {
        // No days, but has time
        emit('update:modelValue', `${startTime.value || ''}-${endTime.value || ''}`);
    } else {
        // Nothing entered
        emit('update:modelValue', '');
    }
};
</script>

<style scoped>
.field {
    display: flex;
    flex-direction: column;
    gap: 6px;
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
    font-weight: 600;
    color: #253D2C;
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

.days-input-container {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 12px;
    position: relative;
}

.days-label {
    font-size: 14px;
    font-weight: 600;
    color: #253D2C;
}

.days-dropdown-wrapper {
    position: relative;
    width: 100%;
}

.days-input-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    cursor: pointer;
}

.days-input {
    width: 100%;
    padding: 10px 35px 10px 10px;
    border-radius: 4px;
    border: 1px solid #ccc;
    font-size: 16px;
    font-family: inherit;
    background-color: white;
    transition: border-color 0.2s ease;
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
    font-size: 12px;
    color: #666;
    transition: transform 0.2s ease;
    pointer-events: none;
}

.dropdown-arrow.open {
    transform: rotate(180deg);
}

.days-dropdown {
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background-color: white;
    border: 1px solid #ccc;
    border-radius: 4px;
    margin-top: 4px;
    max-height: 200px;
    overflow-y: auto;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    z-index: 1000;
}

.dropdown-option {
    display: flex;
    align-items: center;
    padding: 10px 12px;
    cursor: pointer;
    transition: background-color 0.2s ease;
    gap: 8px;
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
    height: 18px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #253D2C;
    font-weight: bold;
    font-size: 14px;
}

.selected-days-display {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 4px;
}

.selected-day-tag {
    display: inline-flex;
    align-items: center;
    padding: 4px 10px;
    background-color: #253D2C;
    color: white;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
}

.selected-day-tag:hover {
    background-color: #2E6F40;
    transform: scale(1.05);
}

.days-hint {
    font-size: 12px;
    color: #666;
    margin: 0;
    font-style: italic;
}
</style>

