<template>
  <div class="reports">
    <!-- 时间范围选择 -->
    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm">
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :shortcuts="dateShortcuts"
          />
        </el-form-item>
        <el-form-item label="应用">
          <el-select v-model="filterForm.appId" placeholder="请选择应用" clearable>
            <el-option 
              v-for="app in applications" 
              :key="app.appId" 
              :label="app.appName" 
              :value="app.appId" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="接口类型">
          <el-select v-model="filterForm.interfaceType" placeholder="请选择接口类型" clearable>
            <el-option label="HTML转PDF(Chrome)" value="html2pdf_chrome" />
            <el-option label="HTML转PDF(iText)" value="html2pdf_itext" />
            <el-option label="iText原生接口" value="itext_native" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetFilter">重置</el-button>
          <el-button type="success" @click="exportReport">导出报表</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 统计概览 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="40" color="#409EFF"><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ reportStats.totalConversions }}</div>
              <div class="stat-label">总转换量</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="40" color="#67C23A"><Check /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ reportStats.successRate }}%</div>
              <div class="stat-label">成功率</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="40" color="#E6A23C"><Timer /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ reportStats.avgResponseTime }}ms</div>
              <div class="stat-label">平均响应时间</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon">
              <el-icon size="40" color="#F56C6C"><Money /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-number">{{ reportStats.totalCost }}</div>
              <div class="stat-label">总费用(元)</div>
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
            <v-chart :option="conversionTrendOption" style="height: 300px;" />
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>接口类型分布</span>
          </template>
          <div class="chart-container">
            <v-chart :option="interfaceDistributionOption" style="height: 300px;" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="charts-row">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>应用转换排行</span>
          </template>
          <div class="chart-container">
            <v-chart :option="appRankingOption" style="height: 300px;" />
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>错误类型统计</span>
          </template>
          <div class="chart-container">
            <v-chart :option="errorTypeOption" style="height: 300px;" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 详细数据表格 -->
    <el-card class="detail-card">
      <template #header>
        <span>转换记录详情</span>
      </template>
      <el-table :data="conversionRecords" style="width: 100%" v-loading="loading">
        <el-table-column prop="appName" label="应用名称" width="150" />
        <el-table-column prop="interfaceType" label="接口类型" width="180" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'success' ? 'success' : 'danger'">
              {{ scope.row.status === 'success' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="responseTime" label="响应时间(ms)" width="120" />
        <el-table-column prop="fileSize" label="文件大小(KB)" width="120" />
        <el-table-column prop="cost" label="费用(元)" width="100" />
        <el-table-column prop="createTime" label="转换时间" width="180" />
        <el-table-column prop="errorMessage" label="错误信息" />
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, PieChart, BarChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import VChart from 'vue-echarts'
import { ElMessage } from 'element-plus'

use([CanvasRenderer, LineChart, PieChart, BarChart, GridComponent, TooltipComponent, LegendComponent])

const loading = ref(false)

const filterForm = reactive({
  dateRange: [],
  appId: '',
  interfaceType: ''
})

const dateShortcuts = [
  {
    text: '最近一周',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
      return [start, end]
    }
  },
  {
    text: '最近一个月',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
      return [start, end]
    }
  },
  {
    text: '最近三个月',
    value: () => {
      const end = new Date()
      const start = new Date()
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
      return [start, end]
    }
  }
]

const applications = ref([
  { appId: 'APP001', appName: '零售系统' },
  { appId: 'APP002', appName: '财务系统' },
  { appId: 'APP003', appName: '人事系统' }
])

const reportStats = reactive({
  totalConversions: 12345,
  successRate: 98.5,
  avgResponseTime: 245,
  totalCost: 1234.56
})

const conversionRecords = ref([
  {
    appName: '零售系统',
    interfaceType: 'HTML转PDF(Chrome)',
    status: 'success',
    responseTime: 234,
    fileSize: 1024,
    cost: 0.1,
    createTime: '2024-01-15 15:30:25',
    errorMessage: ''
  },
  {
    appName: '财务系统',
    interfaceType: 'HTML转PDF(iText)',
    status: 'success',
    responseTime: 189,
    fileSize: 2048,
    cost: 0.2,
    createTime: '2024-01-15 15:28:15',
    errorMessage: ''
  },
  {
    appName: '人事系统',
    interfaceType: 'iText原生接口',
    status: 'error',
    responseTime: 0,
    fileSize: 0,
    cost: 0,
    createTime: '2024-01-15 15:25:42',
    errorMessage: '模板文件不存在'
  }
])

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 3
})

// 图表配置
const conversionTrendOption = ref({
  tooltip: { trigger: 'axis' },
  legend: { data: ['转换量'] },
  xAxis: {
    type: 'category',
    data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月']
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

const interfaceDistributionOption = ref({
  tooltip: { trigger: 'item' },
  legend: { orient: 'vertical', left: 'left' },
  series: [{
    type: 'pie',
    radius: '50%',
    data: [
      { value: 1048, name: 'HTML转PDF(Chrome)' },
      { value: 735, name: 'HTML转PDF(iText)' },
      { value: 580, name: 'iText原生接口' }
    ]
  }]
})

const appRankingOption = ref({
  tooltip: { trigger: 'axis' },
  xAxis: { type: 'value' },
  yAxis: { type: 'category', data: ['人事系统', '财务系统', '零售系统'] },
  series: [{
    type: 'bar',
    data: [320, 302, 301]
  }]
})

const errorTypeOption = ref({
  tooltip: { trigger: 'item' },
  series: [{
    type: 'pie',
    radius: '50%',
    data: [
      { value: 1048, name: '模板文件不存在' },
      { value: 735, name: '参数错误' },
      { value: 580, name: '网络超时' },
      { value: 484, name: '其他错误' }
    ]
  }]
})

const handleSearch = () => {
  console.log('查询条件:', filterForm)
  // 实现查询逻辑
}

const resetFilter = () => {
  filterForm.dateRange = []
  filterForm.appId = ''
  filterForm.interfaceType = ''
}

const exportReport = () => {
  ElMessage.success('报表导出成功')
}

const handleSizeChange = (val) => {
  pagination.pageSize = val
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
}

onMounted(() => {
  // 加载报表数据
})
</script>

<style scoped>
.reports {
  padding: 20px;
}

.filter-card {
  margin-bottom: 20px;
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

.detail-card {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style> 