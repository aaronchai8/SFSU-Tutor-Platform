<template>
  <button class="btn">
    <slot/>
  </button>
</template>

<style scoped>
.btn {
  height: 100px;
  width: 120px;

  background-color: #F5F9F1;
  color: #253D2C;
  cursor: pointer;
  border: none;
  font-weight: 600;
  font-size: 17px;
  text-align: center;

  padding: 0;
}

.btn:hover{
    background-color: #E6EEDF;
}

</style>
