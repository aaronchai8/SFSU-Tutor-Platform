<script setup>

</script>

<template>
    <div class="parent-hero-card">
        <div class="hero-card">
            <h1>EduGator</h1>
            <p>Let us help your studies.</p>
            <router-link to="/find-tutor" class="find-tutors-button">
                Find Tutors
            </router-link>
        </div>
        <img src="../../../public/sfsu_csc_648.jpg" alt="">
    </div>
</template>

<style scoped>
    .parent-hero-card {
        display: flex;
        padding: 17vh 20vw;
        background-color: #F5F9F1;
        height: 30vh;
        gap: 100px;
    }

    img{
        width: 60%;
        height: 120%;
        object-fit: cover;
        border-radius: 4px;
    }

    .hero-card{
        display: flex;
        flex-direction: column;
    }

    h1 {
        font-size: 70px;
        font-style: italic;
        color: #253D2C;
        margin: 0;
    }

    p {
        font-size: 25px;
        color: #2E6F40;
        font-weight: 700;
        font-style: italic;
    }

    .find-tutors-button {
        padding: 10px 15px;
        background-color: #253D2C;
        color: white;
        border: none;
        width: 100px;
        border-radius: 5px;
        text-decoration: none;
        display: inline-block;
        cursor: pointer;
        font-weight: 600;
        text-align: center;
    }
</style>
