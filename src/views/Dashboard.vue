<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="40" color="#409EFF"><Grid /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ stats.applications }}</div>
              <div class="stat-label">应用总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="40" color="#67C23A"><Connection /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ stats.interfaces }}</div>
              <div class="stat-label">接口总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="40" color="#E6A23C"><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ stats.templates }}</div>
              <div class="stat-label">模板总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="40" color="#F56C6C"><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ stats.conversions }}</div>
              <div class="stat-label">今日转换</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="charts-row">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>转换量趋势</span>
          </template>
          <div class="chart-container">
            <v-chart :option="conversionChartOption" style="height: 300px;" />
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>引擎集群使用分布</span>
          </template>
          <div class="chart-container">
            <v-chart :option="clusterDistributionOption" style="height: 300px;" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 子系统接入和部门接入TOP 5 -->
    <el-row :gutter="20" class="top5-row">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>子系统接入TOP 5</span>
          </template>
          <div class="top5-container">
            <div class="top5-item" v-for="(item, index) in subsystemTop5" :key="item.name">
              <div class="rank-number" :class="getRankClass(index + 1)">{{ index + 1 }}</div>
              <div class="item-info">
                <div class="item-name">{{ item.name }}</div>
                <div class="item-desc">{{ item.description }}</div>
              </div>
              <div class="item-stats">
                <div class="stat-item">
                  <span class="stat-label">接入数</span>
                  <span class="stat-value">{{ item.accessCount }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">访问量</span>
                  <span class="stat-value">{{ item.visitCount }}</span>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>部门接入TOP 5</span>
          </template>
          <div class="top5-container">
            <div class="top5-item" v-for="(item, index) in departmentTop5" :key="item.name">
              <div class="rank-number" :class="getRankClass(index + 1)">{{ index + 1 }}</div>
              <div class="item-info">
                <div class="item-name">{{ item.name }}</div>
                <div class="item-desc">{{ item.description }}</div>
              </div>
              <div class="item-stats">
                <div class="stat-item">
                  <span class="stat-label">接入数</span>
                  <span class="stat-value">{{ item.accessCount }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">访问量</span>
                  <span class="stat-value">{{ item.visitCount }}</span>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 最近活动 -->
    <el-row :gutter="20" class="activity-row">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>最近转换记录</span>
          </template>
          <el-table :data="recentConversions" style="width: 100%">
            <el-table-column prop="appName" label="应用" width="120" />
            <el-table-column prop="interfaceType" label="接口类型" width="150" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="scope.row.status === '成功' ? 'success' : 'danger'">
                  {{ scope.row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="time" label="时间" />
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>系统状态</span>
          </template>
          <div class="system-status">
            <div class="status-item">
              <span class="status-label">Chrome引擎集群</span>
              <el-tag type="success">正常</el-tag>
            </div>
            <div class="status-item">
              <span class="status-label">iText引擎集群</span>
              <el-tag type="success">正常</el-tag>
            </div>
            <div class="status-item">
              <span class="status-label">存储服务</span>
              <el-tag type="success">正常</el-tag>
            </div>
            <div class="status-item">
              <span class="status-label">API网关</span>
              <el-tag type="success">正常</el-tag>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, PieChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import VChart from 'vue-echarts'

use([CanvasRenderer, LineChart, PieChart, GridComponent, TooltipComponent, LegendComponent])

const stats = ref({
  applications: 25,
  interfaces: 48,
  templates: 156,
  conversions: 1234
})

const recentConversions = ref([
  { appName: '零售系统', interfaceType: 'chrome', status: '成功', time: '2024-01-15 14:30:25' },
  { appName: '财务系统', interfaceType: 'itext', status: '成功', time: '2024-01-15 14:28:15' },
  { appName: '人事系统', interfaceType: '基础SDK', status: '成功', time: '2024-01-15 14:25:42' },
  { appName: '库存系统', interfaceType: 'chrome', status: '失败', time: '2024-01-15 14:22:18' }
])

// 子系统接入TOP 5数据
const subsystemTop5 = ref([
  { name: '零售业务系统', description: '零售业务相关应用', accessCount: 15, visitCount: 2847 },
  { name: '财务管理系统', description: '财务业务相关应用', accessCount: 12, visitCount: 2156 },
  { name: '人力资源系统', description: '人事管理相关应用', accessCount: 10, visitCount: 1892 },
  { name: '库存管理系统', description: '库存管理相关应用', accessCount: 8, visitCount: 1654 },
  { name: '客户关系系统', description: '客户管理相关应用', accessCount: 7, visitCount: 1432 }
])

// 部门接入TOP 5数据
const departmentTop5 = ref([
  { name: '零售部', description: '零售业务部门', accessCount: 18, visitCount: 3256 },
  { name: '财务部', description: '财务管理部门', accessCount: 14, visitCount: 2897 },
  { name: '人事部', description: '人力资源部门', accessCount: 12, visitCount: 2456 },
  { name: '技术部', description: '技术研发部门', accessCount: 10, visitCount: 2187 },
  { name: '运营部', description: '运营管理部门', accessCount: 8, visitCount: 1876 }
])

// 获取排名样式类
const getRankClass = (rank) => {
  if (rank === 1) return 'rank-gold'
  if (rank === 2) return 'rank-silver'
  if (rank === 3) return 'rank-bronze'
  return 'rank-normal'
}

const conversionChartOption = ref({
  tooltip: { trigger: 'axis' },
  legend: { data: ['转换量'] },
  xAxis: {
    type: 'category',
    data: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00']
  },
  yAxis: { type: 'value' },
  series: [{
    name: '转换量',
    type: 'line',
    data: [120, 200, 150, 80, 70, 110, 130],
    smooth: true,
    areaStyle: {}
  }]
})

const clusterDistributionOption = ref({
  tooltip: { trigger: 'item' },
  legend: { orient: 'vertical', left: 'left' },
  series: [{
    type: 'pie',
    radius: '50%',
    data: [
      { value: 15, name: '公共集群' },
      { value: 8, name: '零售专用集群' },
      { value: 12, name: '财务专用集群' },
      { value: 6, name: '人事专用集群' },
      { value: 4, name: '本地' }
    ],
    emphasis: {
      itemStyle: {
        shadowBlur: 10,
        shadowOffsetX: 0,
        shadowColor: 'rgba(0, 0, 0, 0.5)'
      }
    }
  }]
})
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  height: 120px;
}

.stat-content {
  display: flex;
  align-items: center;
  height: 100%;
}

.stat-icon {
  margin-right: 20px;
}

.stat-number {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.charts-row {
  margin-bottom: 20px;
}

.chart-container {
  width: 100%;
}

.activity-row {
  margin-bottom: 20px;
}

.system-status {
  padding: 10px 0;
}

.status-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}

.status-item:last-child {
  border-bottom: none;
}

.status-label {
  font-size: 14px;
  color: #606266;
}

.top5-row {
  margin-bottom: 20px;
}

.top5-container {
  padding: 10px;
}

.top5-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #f0f0f0;
}

.top5-item:last-child {
  border-bottom: none;
}

.rank-number {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
  margin-right: 20px;
}

.rank-gold {
  color: #FFD700;
}

.rank-silver {
  color: #C0C0C0;
}

.rank-bronze {
  color: #CD7F32;
}

.rank-normal {
  color: #909399;
}

.item-info {
  flex: 1;
}

.item-name {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.item-desc {
  font-size: 14px;
  color: #909399;
}

.item-stats {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-item {
  margin-left: 20px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.stat-value {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}
</style> 