<template>
  <div class="logs">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>操作日志</span>
          <div class="header-actions">
            <el-button type="primary" @click="exportLogs">
              <el-icon><Download /></el-icon>
              导出日志
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索栏 -->
      <div class="search-bar">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="操作用户">
            <el-input v-model="searchForm.user" placeholder="请输入操作用户" clearable />
          </el-form-item>
          <el-form-item label="应用ID">
            <el-input v-model="searchForm.appId" placeholder="请输入应用ID" clearable />
          </el-form-item>
          <el-form-item label="访问路径">
            <el-input v-model="searchForm.path" placeholder="请输入访问路径" clearable />
          </el-form-item>
          <el-form-item label="时间范围">
            <el-date-picker
              v-model="searchForm.timeRange"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              format="YYYY-MM-DD HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 350px"
            />
          </el-form-item>
          <el-form-item class="search-buttons">
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 日志列表 -->
      <el-table :data="paginatedLogs" style="width: 100%" v-loading="loading">
        <el-table-column prop="user" label="操作用户" width="120" />
        <el-table-column prop="appId" label="应用ID" width="120">
          <template #default="scope">
            <el-link type="primary" v-if="scope.row.appId" @click="viewAppDetail(scope.row.appId)">
              {{ scope.row.appId }}
            </el-link>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="action" label="操作对象" width="150" />
        <el-table-column prop="path" label="访问路径" width="200">
          <template #default="scope">
            <el-tooltip :content="scope.row.path" placement="top" v-if="scope.row.path">
              <span class="path-text">{{ scope.row.path }}</span>
            </el-tooltip>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="details" label="详细内容" min-width="200">
          <template #default="scope">
            <span v-if="scope.row.details" class="details-text">{{ scope.row.details }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="ip" label="IP地址" width="140" />
        <el-table-column prop="time" label="操作时间" width="180" />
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
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Download } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const loading = ref(false)
const showDetailsDialog = ref(false)
const currentLog = ref(null)

// 搜索表单
const searchForm = reactive({
  user: '',
  appId: '',
  path: '',
  timeRange: []
})

// 分页配置
const pagination = reactive({
  currentPage: 1,
  pageSize: 20,
  total: 0
})

// 模拟日志数据
const logs = ref([
  {
    id: 1,
    user: 'admin',
    appId: 'APP001',
    action: '零售系统',
    path: '/api/applications',
    details: '新增应用：零售系统，应用编码R001，负责人张三',
    ip: '192.168.1.10',
    time: '2024-01-15 15:30:25'
  },
  {
    id: 2,
    user: 'admin',
    appId: 'APP001',
    action: 'INT001',
    path: '/api/tokens/INT001/online',
    details: '上架Token：HTML转PDF(Chrome)接口',
    ip: '192.168.1.10',
    time: '2024-01-15 15:31:10'
  },
  {
    id: 3,
    user: 'test',
    appId: 'APP002',
    action: '转换报表',
    path: '/api/reports/query',
    details: '查询报表：时间范围2024-01-01至2024-01-15',
    ip: '192.168.1.11',
    time: '2024-01-15 15:32:05'
  },
  {
    id: 4,
    user: 'admin',
    appId: 'APP003',
    action: 'CLUSTER002',
    path: '/api/clusters/CLUSTER002',
    details: '编辑集群：零售专用集群，节点数量更新为5',
    ip: '192.168.1.10',
    time: '2024-01-15 15:33:20'
  },
  {
    id: 5,
    user: 'operator',
    appId: null,
    action: '系统登录',
    path: '/api/auth/login',
    details: '用户登录系统，IP地址：192.168.1.12',
    ip: '192.168.1.12',
    time: '2024-01-15 15:34:00'
  },
  {
    id: 6,
    user: 'admin',
    appId: 'APP001',
    action: '操作日志',
    path: '/api/logs/export',
    details: '导出日志：Excel格式，筛选条件：用户admin，时间范围2024-01-01至2024-01-15',
    ip: '192.168.1.10',
    time: '2024-01-15 15:35:15'
  },
  {
    id: 7,
    user: 'test',
    appId: 'APP002',
    action: 'TMP001',
    path: '/api/templates/TMP001',
    details: '删除模板：财务报告模板，删除原因：模板已过期',
    ip: '192.168.1.11',
    time: '2024-01-15 15:36:30'
  },
  {
    id: 8,
    user: 'admin',
    appId: 'APP003',
    action: 'CLUSTER003',
    path: '/api/clusters/CLUSTER003/offline',
    details: '下架集群：财务专用集群，下架原因：维护升级',
    ip: '192.168.1.10',
    time: '2024-01-15 15:37:45'
  }
])

// 过滤后的日志数据
const filteredLogs = computed(() => {
  return logs.value.filter(log => {
    const matchUser = !searchForm.user || log.user.toLowerCase().includes(searchForm.user.toLowerCase())
    const matchAppId = !searchForm.appId || (log.appId && log.appId.toLowerCase().includes(searchForm.appId.toLowerCase()))
    const matchPath = !searchForm.path || (log.path && log.path.toLowerCase().includes(searchForm.path.toLowerCase()))
    
    let matchTime = true
    if (searchForm.timeRange && searchForm.timeRange.length === 2) {
      const logTime = new Date(log.time)
      const startTime = new Date(searchForm.timeRange[0])
      const endTime = new Date(searchForm.timeRange[1])
      matchTime = logTime >= startTime && logTime <= endTime
    }
    
    return matchUser && matchAppId && matchPath && matchTime
  })
})

// 分页后的日志数据
const paginatedLogs = computed(() => {
  const start = (pagination.currentPage - 1) * pagination.pageSize
  const end = start + pagination.pageSize
  return filteredLogs.value.slice(start, end)
})

// 更新分页总数
const updatePaginationTotal = () => {
  pagination.total = filteredLogs.value.length
}

// 搜索处理
const handleSearch = () => {
  pagination.currentPage = 1
  updatePaginationTotal()
  ElMessage.success(`搜索完成，共找到 ${filteredLogs.value.length} 条记录`)
}

// 重置搜索
const resetSearch = () => {
  searchForm.user = ''
  searchForm.appId = ''
  searchForm.path = ''
  searchForm.timeRange = []
  pagination.currentPage = 1
  updatePaginationTotal()
  ElMessage.info('搜索条件已重置')
}

// 分页处理
const handleSizeChange = (val) => {
  pagination.pageSize = val
  pagination.currentPage = 1
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
}

// 查看应用详情
const viewAppDetail = (appId) => {
  router.push(`/applications/${appId}`)
}

// 导出日志
const exportLogs = () => {
  ElMessage.success('日志导出功能开发中...')
}

// 初始化
updatePaginationTotal()
</script>

<style scoped>
.logs {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.search-bar {
  margin-bottom: 20px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
  border: 1px solid #e9ecef;
  border-top: 2px solid #409eff;
}

.search-form {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
}

.search-form .el-form-item {
  margin-bottom: 0;
  margin-right: 20px;
}

.search-buttons {
  margin-left: auto !important;
  margin-right: 0 !important;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.path-text {
  display: inline-block;
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.log-details {
  padding: 20px 0;
}

.detail-item {
  margin-bottom: 15px;
  display: flex;
  align-items: flex-start;
}

.detail-item .label {
  font-weight: bold;
  min-width: 100px;
  margin-right: 10px;
  color: #606266;
}

.details-content {
  flex: 1;
  background-color: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 10px;
  max-height: 200px;
  overflow-y: auto;
}

.details-content pre {
  margin: 0;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  line-height: 1.4;
  color: #333;
}
</style> 