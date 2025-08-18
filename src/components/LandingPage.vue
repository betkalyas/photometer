<template>
  <a-layout class="landing-layout">
    <!-- Hero Section -->
    <div class="hero-section">
      <a-row type="flex" justify="center" align="middle" class="hero-content">
        <a-col :xs="24" :sm="20" :md="16" :lg="12" :xl="10" class="text-center">
          <a-typography-title class="hero-title">Unlock Your Creative Potential with Photometer</a-typography-title>
          <a-typography-paragraph class="hero-subtitle">Seamlessly manage, edit, and analyze your images with our intuitive tools.</a-typography-paragraph>
          <router-link to="/app">
            <a-button type="primary" size="large" class="hero-cta-button">Get Started</a-button>
          </router-link>
        </a-col>
      </a-row>
    </div>

    <!-- Features Section -->
    <a-layout-content class="features-section">
      <a-row type="flex" justify="center">
        <a-col :xs="24" :sm="20" :md="18" :lg="16">
          <a-typography-title :level="2" class="section-title">Powerful Features at Your Fingertips</a-typography-title>
          <a-row :gutter="[32, 32]">
            <a-col :xs="24" :sm="12" :md="8" v-for="(feature, index) in features" :key="index">
              <a-card hoverable class="feature-card">
                <template #cover>
                  <div class="feature-icon-wrapper">
                    <component :is="feature.icon" class="feature-icon" />
                  </div>
                </template>
                <a-card-meta :title="feature.title" :description="feature.description"></a-card-meta>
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
          <a-typography-title class="cta-title">Ready to Transform Your Workflow?</a-typography-title>
          <a-typography-paragraph class="cta-subtitle">Join thousands of satisfied users and experience the future of image analysis.</a-typography-paragraph>
          <router-link to="/app">
            <a-button type="primary" size="large" class="cta-button">Start Your Free Trial</a-button>
          </router-link>
        </a-col>
      </a-row>
    </div>

    <!-- Footer -->
    <Footer />
  </a-layout>
</template>

<script setup>
import { ref } from 'vue';
import Footer from './Footer.vue';
import {
  ToolOutlined,
  AreaChartOutlined,
  LayoutOutlined,
  ShareAltOutlined,
  CloudOutlined,
  BarChartOutlined,
} from '@ant-design/icons-vue';

const features = ref([
  {
    icon: ToolOutlined,
    title: 'Precision Drawing',
    description: 'Draw lines, polygons, and cotations with pixel-perfect accuracy.',
  },
  {
    icon: AreaChartOutlined,
    title: 'Smart Measurements',
    description: 'Instantly calculate areas and lengths with intelligent tools.',
  },
  {
    icon: LayoutOutlined,
    title: 'Intuitive Interface',
    description: 'A clean and user-friendly design that makes image analysis a breeze.',
  },
  {
    icon: ShareAltOutlined,
    title: 'Collaborate & Share',
    description: 'Easily share your projects and collaborate with your team.',
  },
  {
    icon: CloudOutlined,
    title: 'Cloud Integration',
    description: 'Access your projects from anywhere with secure cloud storage.',
  },
  {
    icon: BarChartOutlined,
    title: 'Advanced Analytics',
    description: 'Gain insights from your image data with powerful analytics.',
  },
]);
</script>

<style scoped>
.landing-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.hero-section {
  background: linear-gradient(135deg, #001529, #1890ff);
  color: white;
  padding: 80px 20px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh; /* Ensure it takes a good portion of the viewport height */
}

.hero-content {
  width: 100%;
}

.hero-title {
  color: white !important;
  font-size: 3.5em;
  margin-bottom: 16px;
}

.hero-subtitle {
  color: rgba(255, 255, 255, 0.8) !important;
  font-size: 1.3em;
  margin-bottom: 32px;
}

.hero-cta-button {
  border-radius: 25px;
  padding: 10px 30px;
  height: auto;
  font-size: 1.1em;
}

.features-section {
  padding: 60px 20px;
  background-color: #f0f2f5;
  text-align: center;
}

.section-title {
  margin-bottom: 40px !important;
  color: #001529 !important;
}

.feature-card {
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.feature-icon-wrapper {
  background-color: #1890ff;
  padding: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100px;
}

.feature-icon {
  font-size: 3em;
  color: white;
}

.ant-card-meta-title {
  font-size: 1.2em;
  font-weight: bold;
  margin-top: 16px;
}

.ant-card-meta-description {
  color: rgba(0, 0, 0, 0.65);
}

.cta-section {
  background: linear-gradient(135deg, #1890ff, #001529);
  color: white;
  padding: 80px 20px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cta-content {
  width: 100%;
}

.cta-title {
  color: white !important;
  font-size: 3em;
  margin-bottom: 16px;
}

.cta-subtitle {
  color: rgba(255, 255, 255, 0.8) !important;
  font-size: 1.2em;
  margin-bottom: 32px;
}

.cta-button {
  border-radius: 25px;
  padding: 10px 30px;
  height: auto;
  font-size: 1.1em;
  background-color: white;
  color: #1890ff;
  border: none;
}

.cta-button:hover {
  background-color: #e6f7ff;
  color: #1890ff;
}

.text-center {
  text-align: center;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .hero-title {
    font-size: 2.5em;
  }
  .hero-subtitle {
    font-size: 1em;
  }
  .cta-title {
    font-size: 2.5em;
  }
  .cta-subtitle {
    font-size: 1em;
  }
  .features-section {
    padding: 40px 15px;
  }
  .section-title {
    font-size: 2em;
  }
}
</style>