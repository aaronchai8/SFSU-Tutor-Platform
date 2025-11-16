<template>
    <div class="field">
        <label for="availability">Availability</label>
        <select
            id="availability"
            name="availability"
            data-role="availability-select"
            :value="modelValue"
            @change="$emit('update:modelValue', $event.target.value)"
        >
            <option value="">Select your availability</option>
            <option value="mon-wed-evening">Mon/Wed 6–9pm</option>
            <option value="tue-thu-afternoon">Tue/Thu 1–4pm</option>
            <option value="sat-morning">Sat 10am–2pm</option>
            <option value="sun-evening">Sun 5–9pm</option>
            <option value="flexible">Flexible / Contact for schedule</option>
        </select>
    </div>
</template>

<script setup>
defineProps({
    modelValue: {
        type: String,
        default: ''
    }
})

defineEmits(['update:modelValue'])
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

    select {
        width: 100%;
        padding: 8px;
        border-radius: 4px;
        border: 1px solid #ccc;
        font-size: 16px;
    }
</style>