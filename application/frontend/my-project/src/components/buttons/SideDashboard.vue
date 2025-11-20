<script setup>
    // Define the prop for the image source
    defineProps({
        imageSrc: {
            type: String,
            required: true // Make sure an image source is always provided
        }
    });
</script>

<template>
  <button class="btn">
    <img :src="imageSrc" />
    <slot/>
  </button>
</template>

<style scoped>
/* Styles remain the same */
.btn {
  height: 120px;
  width: 120px;

  background-color: #F5F9F1;
  color: #253D2C;
  cursor: pointer;
  border: none;
  font-weight: 600;
  font-size: 17px;
  text-align: center;
  align-items: center;
  padding: 10px 0px;

  display: flex;
  flex-direction: column;

}

.btn:hover{
    background-color: #E6EEDF;
}

.btn img {
  width: 60px;
  height: 60px;
}

</style>