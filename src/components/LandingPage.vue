<template>
  <a-layout class="layout">
    <!-- Banner -->
    <div class="banner">
      <h1>Welcome to Photometer</h1>
      <p>Your ultimate solution for photo management.</p>
      <router-link to="/app">
        <a-button type="primary" size="large">Get Started</a-button>
      </router-link>
    </div>

    <!-- Main Content with Cards -->
    <a-layout-content style="padding: 0 50px; margin-top: 24px;">
      <div :style="{ background: '#fff', padding: '24px', minHeight: '280px' }">
        <a-row :gutter="[16, 16]">
          <a-col :span="8" v-for="n in 3" :key="n">
            <a-card hoverable title="Feature Title">
              <template #cover>
                <img alt="example" src="https://gw.alipayobjects.com/zos/rmsportal/JiqGstEfoWAOHiTxclqi.png" />
              </template>
              <a-card-meta title="Card Title">
                <template #description>This is the description of the card. Explore the amazing features we offer.</template>
              </a-card-meta>
            </a-card>
          </a-col>
        </a-row>
      </div>
    </a-layout-content>

    <!-- Footer -->
    <Footer />
  </a-layout>
</template>

<script setup>
import Footer from './Footer.vue';
</script>

<style scoped>
.banner {
  background-color: #001529;
  color: white;
  padding: 50px 20px;
  text-align: center;
}

.banner h1 {
  color: white;
  font-size: 3em;
}

.banner p {
  margin-bottom: 24px;
}
</style>