<template>
  <a-layout class="landing-layout">
    <!-- Hero Section -->
    <div class="hero-section">
      <a-row type="flex" justify="center" align="middle" class="hero-content">
        <a-col :xs="24" :sm="20" :md="16" :lg="12" :xl="10" class="text-center">
          <a-typography-title class="hero-title"
            >Unlock Your Creative Potential with Photometer</a-typography-title
          >
          <a-typography-paragraph class="hero-subtitle"
            >Seamlessly manage, edit, and analyze your images with our intuitive
            tools.</a-typography-paragraph
          >
          <router-link to="/app">
            <a-button type="primary" size="large" class="hero-cta-button"
              >Get Started</a-button
            >
          </router-link>
        </a-col>
      </a-row>
    </div>

    <!-- Features Section -->
    <a-layout-content class="features-section">
      <a-row type="flex" justify="center">
        <a-col :xs="24" :sm="20" :md="18" :lg="16">
          <a-typography-title :level="2" class="section-title"
            >Powerful Features at Your Fingertips</a-typography-title
          >
          <a-row :gutter="[32, 32]">
            <a-col
              :xs="24"
              :sm="12"
              :md="8"
              v-for="(feature, index) in features"
              :key="index"
            >
              <a-card hoverable class="feature-card">
                <template #cover>
                  <div class="feature-icon-wrapper">
                    <component :is="feature.icon" class="feature-icon" />
                  </div>
                </template>
                <a-card-meta
                  :title="feature.title"
                  :description="feature.description"
                ></a-card-meta>
              </a-card>
            </a-col>
          </a-row>
        </a-col>
      </a-row>
    </a-layout-content>

    <!-- Call to Action Section -->
    <div class="cta-section">
      <a-row type="flex" justify="center" align="middle" class="cta-content">
        <a-col :xs="24" :sm="20" :md="16" :lg="12" :xl="10" class="text-center">
          <a-typography-title class="cta-title"
            >Ready to Transform Your Workflow?</a-typography-title
          >
          <a-typography-paragraph class="cta-subtitle"
            >Join thousands of satisfied users and experience the future of
            image analysis.</a-typography-paragraph
          >
          <router-link to="/app">
            <a-button type="primary" size="large" class="cta-button"
              >Start Your Free Trial</a-button
            >
          </router-link>
        </a-col>
      </a-row>
    </div>

    <!-- Footer -->
    <Footer />
  </a-layout>
</template>

<script setup>
import { ref } from "vue";
import Footer from "./Footer.vue";
import {
  ToolOutlined,
  AreaChartOutlined,
  LayoutOutlined,
  ShareAltOutlined,
  CloudOutlined,
  BarChartOutlined,
} from "@ant-design/icons-vue";
import "../assets/css/landing-page.css";

const features = ref([
  {
    icon: ToolOutlined,
    title: "Precision Drawing",
    description:
      "Draw lines, polygons, and cotations with pixel-perfect accuracy.",
  },
  {
    icon: AreaChartOutlined,
    title: "Smart Measurements",
    description:
      "Instantly calculate areas and lengths with intelligent tools.",
  },
  {
    icon: LayoutOutlined,
    title: "Intuitive Interface",
    description:
      "A clean and user-friendly design that makes image analysis a breeze.",
  },
  {
    icon: ShareAltOutlined,
    title: "Collaborate & Share",
    description: "Easily share your projects and collaborate with your team.",
  },
  {
    icon: CloudOutlined,
    title: "Cloud Integration",
    description:
      "Access your projects from anywhere with secure cloud storage.",
  },
  {
    icon: BarChartOutlined,
    title: "Advanced Analytics",
    description: "Gain insights from your image data with powerful analytics.",
  },
]);
</script>

<style scoped>
/* Styles moved to ../assets/css/landing-page.css */
</style>
