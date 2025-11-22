<script setup>
    import TimeRangeForm from '../FormsComponents/TimeRangeForm.vue';
    import FillForm from '../FormsComponents/FillForm.vue';
    import InputForm from '../FormsComponents/InputForm.vue';
</script>

<template>
    <div class="container">
        <div class="tutor-post-card">
            <header class="tutor-post-header">
                <h1>Create Post</h1>
                <p class="sub">Describe your expertise and availability</p>
            </header>

            <form class="tutor-post-form" @submit.prevent>
                <FillForm id="Subject" placeholder="Subject"/>
                <FillForm id="professor" placeholder="Professor"/>
                <TimeRangeForm/>
                <InputForm id="notes" placeholder="Notes"/>
                <div class="actions">
                    <button type="submit" class="btn-submit" data-role="submit-btn">Submit Post</button>
                    <button type="button" class="btn-cancel" data-role="cancel-btn">Cancel</button>
                </div>
            </form>
        </div>
    </div>
</template>


<style scoped>
    h1 {
        color: #253D2C;
    }

    p {
        font-size: 18px;
        color: #2E6F40;
        font-weight: 600;
    }

    .tutor-post-form {
        display: flex;
        flex-direction: column;
        gap: 16px;
        justify-items: center;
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
    }

    .actions {
        display: flex;
        gap: 10px;
    }

    .container {
        display: flex;
        justify-content: center;
        align-items: center;
        height: calc(100vh - 200px);
    }

</style>
