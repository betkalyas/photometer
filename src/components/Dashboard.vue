<template>
  <a-layout style="min-height: 100vh">
    <Sidebar v-model:collapsed="collapsed" v-model:selectedKeys="selectedKeys" />
    <a-layout>
      <Navbar />
      <MainContent />
    </a-layout>
  </a-layout>
</template>

<script setup>
import { ref } from 'vue';
import Sidebar from './Sidebar.vue';
import Navbar from './Navbar.vue';
import MainContent from './MainContent.vue';

const collapsed = ref(false);
const selectedKeys = ref(['1']);
</script>
