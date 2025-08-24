<template>
  <a-layout class="dashboard-layout">
    <Sidebar
      v-model:collapsed="collapsed"
      v-model:selectedKeys="selectedKeys"
    />
    <a-layout>
      <Navbar />
      <MainContent />
    </a-layout>
  </a-layout>
</template>

<script setup>
import { ref } from "vue";
import Sidebar from "./Sidebar.vue";
import Navbar from "./Navbar.vue";
import MainContent from "./MainContent.vue";
import "../assets/css/dashboard.css";

const collapsed = ref(true);
const selectedKeys = ref(["1"]);
</script>
