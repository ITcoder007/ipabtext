<template>
  <div class="clusters">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>引擎集群管理</span>
          <div class="header-actions">
            <el-button type="warning" @click="handleRestoreClusters">
              <el-icon><RefreshLeft /></el-icon>
              恢复
            </el-button>
            <el-button type="primary" @click="showAddDialog = true">
              <el-icon><Plus /></el-icon>
              新增集群
            </el-button>
          </div>
        </div>
      </template>

      <!-- 集群搜索栏 -->
      <div class="search-bar">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="集群ID">
            <el-input v-model="searchForm.clusterId" placeholder="请输入集群ID" clearable />
          </el-form-item>
          <el-form-item label="集群名称">
            <el-input v-model="searchForm.clusterName" placeholder="请输入集群名称" clearable />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="searchForm.status" placeholder="请选择状态" clearable style="width: 120px">
              <el-option label="初始" value="initial" />
              <el-option label="已上架" value="online" />
              <el-option label="下架中" value="offline_processing" />
              <el-option label="已下架" value="offline" />
            </el-select>
          </el-form-item>
          <el-form-item class="search-buttons">
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 集群列表 -->
      <el-table :data="paginatedClusters" style="width: 100%" v-loading="loading">
        <el-table-column prop="clusterId" label="集群ID" width="120" />
        <el-table-column prop="clusterName" label="集群名称" width="200" />
        <el-table-column prop="containerCluster" label="容器集群名" width="200" />
        <el-table-column prop="status" label="状态" width="120">
          <template #default="scope">
            <el-tag 
              :type="getStatusType(scope.row.status)"
              :class="{ 'clickable-status': scope.row.status === 'offline_processing' }"
              @click="handleQuickOffline(scope.row)"
            >
              {{ getStatusText(scope.row.status, scope.row.offlineStartTime) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="280">
          <template #default="scope">
            <el-tooltip 
              :content="getEditTooltip(scope.row.status)" 
              placement="top" 
              :disabled="canEdit(scope.row.status)"
            >
              <el-button 
                size="small" 
                @click="handleEdit(scope.row)"
                :disabled="!canEdit(scope.row.status)"
              >编辑</el-button>
            </el-tooltip>
            <el-button 
              size="small" 
              type="success"
              @click="handleOnline(scope.row)"
              v-if="canOnline(scope.row.status)"
            >上架</el-button>
            <el-button 
              size="small" 
              type="warning"
              @click="handleOffline(scope.row)"
              v-if="canOffline(scope.row.status)"
            >下架</el-button>
            <el-button 
              size="small" 
              type="danger"
              @click="handleConfirmOffline(scope.row)"
              v-if="canConfirmOfflineAction(scope.row.status, scope.row.offlineStartTime)"
            >下架确认</el-button>
            <el-tooltip 
              :content="getDeleteTooltip(scope.row.status)" 
              placement="top" 
              :disabled="canDelete(scope.row.status)"
            >
              <el-button 
                size="small" 
                type="danger" 
                @click="handleDelete(scope.row)"
                :disabled="!canDelete(scope.row.status)"
              >删除</el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页组件 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="filteredClusters.length"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 新增/编辑集群对话框 -->
    <el-dialog
      v-model="showAddDialog"
      :title="isEdit ? '编辑集群' : '新增集群'"
      width="500px"
    >
      <el-form :model="clusterForm" :rules="rules" ref="clusterFormRef" label-width="120px">
        <el-form-item label="集群名称" prop="clusterName">
          <el-input v-model="clusterForm.clusterName" placeholder="请输入集群名称" />
        </el-form-item>
        <el-form-item label="容器集群名" prop="containerCluster">
          <el-input v-model="clusterForm.containerCluster" placeholder="请输入容器集群名" />
        </el-form-item>
        <el-form-item label="节点数量" prop="nodeCount">
          <el-input-number v-model="clusterForm.nodeCount" :min="1" :max="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="集群描述" prop="description">
          <el-input 
            v-model="clusterForm.description" 
            type="textarea" 
            :rows="3"
            placeholder="请输入集群描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showAddDialog = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 恢复集群选择对话框 -->
    <el-dialog v-model="showRestoreDialog" title="选择要恢复的集群" width="600px">
      <div class="restore-content">
        <p class="restore-tip">请选择要恢复的集群，恢复后状态将变为初始状态：</p>
        <el-table 
          :data="deletedClusters" 
          style="width: 100%" 
          @selection-change="restoreSelection = $event"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="clusterId" label="集群ID" width="120" />
          <el-table-column prop="clusterName" label="集群名称" width="150" />
          <el-table-column prop="nodeCount" label="节点数量" width="100" />
          <el-table-column prop="description" label="集群描述" />
          <el-table-column prop="deletedTime" label="删除时间" width="160" />
        </el-table>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showRestoreDialog = false">取消</el-button>
          <el-button 
            type="primary" 
            @click="handleConfirmRestore"
            :disabled="restoreSelection.length === 0"
          >
            恢复选中项 ({{ restoreSelection.length }})
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 集群监控对话框 -->
    <el-dialog v-model="showMonitorDialog" title="集群监控" width="800px">
      <div class="monitor-content">
        <div class="monitor-header">
          <h3>{{ currentCluster.clusterName }} - 实时监控</h3>
        </div>
        
        <!-- 监控指标卡片 -->
        <el-row :gutter="20" class="monitor-stats">
          <el-col :span="6">
            <el-card class="monitor-card">
              <div class="monitor-stat">
                <div class="stat-icon">
                  <el-icon size="30" color="#409EFF"><Cpu /></el-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-number">{{ monitorData.cpuUsage }}%</div>
                  <div class="stat-label">CPU使用率</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="monitor-card">
              <div class="monitor-stat">
                <div class="stat-icon">
                  <el-icon size="30" color="#67C23A"><Monitor /></el-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-number">{{ monitorData.memoryUsage }}%</div>
                  <div class="stat-label">内存使用率</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="monitor-card">
              <div class="monitor-stat">
                <div class="stat-icon">
                  <el-icon size="30" color="#E6A23C"><Connection /></el-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-number">{{ monitorData.activeConnections }}</div>
                  <div class="stat-label">活跃连接数</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="monitor-card">
              <div class="monitor-stat">
                <div class="stat-icon">
                  <el-icon size="30" color="#F56C6C"><Timer /></el-icon>
                </div>
                <div class="stat-info">
                  <div class="stat-number">{{ monitorData.avgResponseTime }}ms</div>
                  <div class="stat-label">平均响应时间</div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <!-- 节点状态表格 -->
        <el-card class="node-status-card">
          <template #header>
            <span>节点状态</span>
          </template>
          <el-table :data="nodeStatus" style="width: 100%">
            <el-table-column prop="nodeId" label="节点ID" width="120" />
            <el-table-column prop="nodeName" label="节点名称" width="150" />
            <el-table-column prop="status" label="状态" width="100">
              <template #default="scope">
                <el-tag :type="scope.row.status === 'running' ? 'success' : 'danger'">
                  {{ scope.row.status === 'running' ? '运行中' : '异常' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="cpuUsage" label="CPU使用率" width="120">
              <template #default="scope">
                <el-progress :percentage="scope.row.cpuUsage" :color="getProgressColor(scope.row.cpuUsage)" />
              </template>
            </el-table-column>
            <el-table-column prop="memoryUsage" label="内存使用率" width="120">
              <template #default="scope">
                <el-progress :percentage="scope.row.memoryUsage" :color="getProgressColor(scope.row.memoryUsage)" />
              </template>
            </el-table-column>
            <el-table-column prop="lastHeartbeat" label="最后心跳" />
          </el-table>
        </el-card>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, RefreshLeft, Cpu, Monitor, Connection, Timer } from '@element-plus/icons-vue'

const loading = ref(false)
const showAddDialog = ref(false)
const showMonitorDialog = ref(false)
const showRestoreDialog = ref(false)
const isEdit = ref(false)
const clusterFormRef = ref()

// 搜索表单数据
const searchForm = reactive({
  clusterId: '',
  clusterName: '',
  engineType: '',
  status: ''
})

// 恢复选择的数据
const restoreSelection = ref([])

const clusterForm = reactive({
  clusterId: '',
  clusterName: '',
  containerCluster: '',
  engineType: '',
  nodeCount: 1,
  description: ''
})

const rules = {
  clusterName: [
    { required: true, message: '请输入集群名称', trigger: 'blur' }
  ],
  containerCluster: [
    { required: true, message: '请输入容器集群名', trigger: 'blur' }
  ],
  engineType: [
    { required: true, message: '请选择引擎类型', trigger: 'change' }
  ],
  nodeCount: [
    { required: true, message: '请输入节点数量', trigger: 'blur' }
  ]
}

const clusters = ref([
  {
    clusterId: 'CLUSTER001',
    clusterName: '公共集群',
    containerCluster: 'public-cluster',
    engineType: 'chrome',
    nodeCount: 5,
    status: 'online', // online: 已上架, offline: 已下架, initial: 初始, offline_processing: 下架中
    createTime: '2024-01-10 10:30:00',
    offlineStartTime: null // 开始下架的时间
  },
  {
    clusterId: 'CLUSTER002',
    clusterName: '零售专用集群',
    containerCluster: 'retail-cluster',
    engineType: 'itext',
    nodeCount: 3,
    status: 'online',
    createTime: '2024-01-12 14:20:00',
    offlineStartTime: null
  },
  {
    clusterId: 'CLUSTER003',
    clusterName: '财务专用集群',
    containerCluster: 'finance-cluster',
    engineType: 'chrome',
    nodeCount: 4,
    status: 'initial',
    createTime: '2024-01-15 09:15:00',
    offlineStartTime: null
  }
])

// 已删除的集群数据（用于恢复功能）
const deletedClusters = ref([
  {
    clusterId: 'CLUSTER004',
    clusterName: '测试集群',
    containerCluster: 'test-cluster',
    engineType: 'chrome',
    nodeCount: 2,
    status: 'offline',
    createTime: '2024-01-08 14:20:00',
    offlineStartTime: null,
    deletedTime: '2024-01-15 16:30:00',
    description: '测试用集群'
  },
  {
    clusterId: 'CLUSTER005',
    clusterName: '开发集群',
    containerCluster: 'dev-cluster',
    engineType: 'itext',
    nodeCount: 1,
    status: 'offline',
    createTime: '2024-01-05 09:15:00',
    offlineStartTime: null,
    deletedTime: '2024-01-12 11:45:00',
    description: '开发环境集群'
  }
])

const currentCluster = ref({})
const monitorData = reactive({
  cpuUsage: 65,
  memoryUsage: 78,
  activeConnections: 156,
  avgResponseTime: 245
})

const nodeStatus = ref([
  {
    nodeId: 'NODE001',
    nodeName: 'node-1',
    status: 'running',
    cpuUsage: 45,
    memoryUsage: 62,
    lastHeartbeat: '2024-01-15 15:30:25'
  },
  {
    nodeId: 'NODE002',
    nodeName: 'node-2',
    status: 'running',
    cpuUsage: 78,
    memoryUsage: 85,
    lastHeartbeat: '2024-01-15 15:30:20'
  },
  {
    nodeId: 'NODE003',
    nodeName: 'node-3',
    status: 'error',
    cpuUsage: 0,
    memoryUsage: 0,
    lastHeartbeat: '2024-01-15 15:25:10'
  }
])

// 计算下架天数
const getOfflineDays = (offlineStartTime) => {
  if (!offlineStartTime) return 0
  const start = new Date(offlineStartTime)
  const now = new Date()
  const diffTime = Math.abs(now - start)
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}

// 检查是否可以确认下架
const canConfirmOffline = (offlineStartTime) => {
  return getOfflineDays(offlineStartTime) >= 10
}

// 获取状态显示文本
const getStatusText = (status, offlineStartTime) => {
  switch (status) {
    case 'initial': return '初始'
    case 'online': return '已上架'
    case 'offline_processing': return `下架中(${getOfflineDays(offlineStartTime)}/10天)`
    case 'offline': return '已下架'
    default: return '未知'
  }
}

// 获取状态标签类型
const getStatusType = (status) => {
  switch (status) {
    case 'initial': return 'info'
    case 'online': return 'success'
    case 'offline_processing': return 'warning'
    case 'offline': return 'danger'
    default: return 'info'
  }
}

// 检查是否可以编辑
const canEdit = (status) => {
  return status === 'offline' || status === 'initial' || status === 'offline_processing'
}

// 检查是否可以删除
const canDelete = (status) => {
  return status === 'offline' || status === 'initial'
}

// 获取删除按钮的提示信息
const getDeleteTooltip = (status) => {
  switch (status) {
    case 'online': return '已上架的集群不能删除，请先下架'
    case 'offline_processing': return '下架中的集群不能删除，请等待下架完成'
    default: return ''
  }
}

// 获取编辑按钮的提示信息
const getEditTooltip = (status) => {
  switch (status) {
    case 'online': return '已上架的集群不能编辑，请先下架'
    default: return ''
  }
}

// 检查是否可以上架
const canOnline = (status) => {
  return status === 'initial' || status === 'offline_processing'
}

// 检查是否可以下架
const canOffline = (status) => {
  return status === 'online'
}

// 检查是否可以确认下架
const canConfirmOfflineAction = (status, offlineStartTime) => {
  return status === 'offline_processing' && canConfirmOffline(offlineStartTime)
}

const handleEdit = (row) => {
  isEdit.value = true
  Object.assign(clusterForm, row)
  showAddDialog.value = true
}

const handleMonitor = (row) => {
  currentCluster.value = row
  showMonitorDialog.value = true
}

const handleOnline = (row) => {
  ElMessageBox.confirm(
    `确定要上架集群 "${row.clusterName}" 吗？`,
    '确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    row.status = 'online'
    row.offlineStartTime = null
    ElMessage.success('上架成功')
  })
}

const handleOffline = (row) => {
  ElMessageBox.confirm(
    `确定要下架集群 "${row.clusterName}" 吗？集群将进入10天静默期。`,
    '确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    row.status = 'offline_processing'
    row.offlineStartTime = new Date().toISOString()
    ElMessage.success('集群已进入下架流程，10天后可确认下架')
  })
}

const handleConfirmOffline = (row) => {
  ElMessageBox.confirm(
    `确定要确认下架集群 "${row.clusterName}" 吗？此操作不可撤销。`,
    '确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    row.status = 'offline'
    ElMessage.success('下架确认成功')
  })
}

const handleQuickOffline = (row) => {
  if (row.status === 'offline_processing') {
    ElMessageBox.confirm(
      `确定要快速结束集群 "${row.clusterName}" 的静默期吗？此操作将直接将其状态改为已下架。`,
      '快速结束静默期',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    ).then(() => {
      row.status = 'offline'
      row.offlineStartTime = null
      ElMessage.success('静默期已结束，集群状态已改为已下架')
    })
  }
}

const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除集群 "${row.clusterName}" 吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    // 将集群移到已删除列表
    const deletedCluster = {
      ...row,
      deletedTime: new Date().toLocaleString('zh-CN')
    }
    deletedClusters.value.push(deletedCluster)
    
    // 从集群列表中删除
    const index = clusters.value.findIndex(item => item.clusterId === row.clusterId)
    if (index > -1) {
      clusters.value.splice(index, 1)
      
      // 更新分页数据
      if (filteredClusters.value === clusters.value) {
        handleCurrentChange()
      } else {
        // 如果当前有搜索过滤，需要重新搜索
        handleSearch()
      }
      
      ElMessage.success('删除成功')
    }
  })
}

const handleSubmit = async () => {
  if (!clusterFormRef.value) return
  
  await clusterFormRef.value.validate((valid) => {
    if (valid) {
      if (isEdit.value) {
        // 编辑模式
        const clusterIndex = clusters.value.findIndex(item => item.clusterId === clusterForm.clusterId)
        if (clusterIndex > -1) {
          Object.assign(clusters.value[clusterIndex], clusterForm)
        }
        ElMessage.success('编辑成功')
      } else {
        // 新增模式
        const newClusterId = 'CLUSTER' + String(clusters.value.length + 1).padStart(3, '0')
        const newCluster = {
          ...clusterForm,
          clusterId: newClusterId,
          status: 'initial', // 初始状态
          createTime: new Date().toLocaleString('zh-CN'),
          offlineStartTime: null
        }
        clusters.value.push(newCluster)
        ElMessage.success('新增成功')
      }
      
      // 更新分页数据
      if (filteredClusters.value === clusters.value) {
        handleCurrentChange()
      }
      
      showAddDialog.value = false
      resetForm()
    }
  })
}

const resetForm = () => {
  clusterForm.clusterId = ''
  clusterForm.clusterName = ''
  clusterForm.containerCluster = ''
  clusterForm.engineType = ''
  clusterForm.nodeCount = 1
  clusterForm.description = ''
  isEdit.value = false
}

const handleRestoreClusters = () => {
  if (deletedClusters.value.length === 0) {
    ElMessage.info('没有可恢复的集群')
    return
  }

  // 清空之前的选择
  restoreSelection.value = []
  showRestoreDialog.value = true
}

const handleConfirmRestore = () => {
  if (restoreSelection.value.length === 0) return

  ElMessageBox.confirm(
    `确定要恢复选中 ${restoreSelection.value.length} 个集群吗？恢复后状态将变为初始状态。`,
    '恢复集群',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    // 恢复选中集群
    restoreSelection.value.forEach(selectedCluster => {
      const index = deletedClusters.value.findIndex(item => item.clusterId === selectedCluster.clusterId)
      if (index > -1) {
        const restoredCluster = {
          ...selectedCluster,
          status: 'initial', // 恢复为初始状态
          offlineStartTime: null,
          deletedTime: undefined // 移除删除时间
        }
        clusters.value.push(restoredCluster)
        deletedClusters.value.splice(index, 1)
      }
    })
    
    // 更新分页数据
    if (filteredClusters.value === clusters.value) {
      handleCurrentChange()
    } else {
      // 如果当前有搜索过滤，需要重新搜索
      handleSearch()
    }
    
    ElMessage.success(`成功恢复 ${restoreSelection.value.length} 个集群`)
    showRestoreDialog.value = false
  })
}

// 分页相关
const currentPage = ref(1)
const pageSize = ref(10)
const paginatedClusters = ref([])
const filteredClusters = ref([])

// 初始化分页数据
const initPagination = () => {
  filteredClusters.value = clusters.value
  handleCurrentChange()
}

// 处理搜索过滤
const handleSearch = () => {
  console.log('集群搜索条件:', searchForm)
  
  // 根据搜索条件过滤数据
  filteredClusters.value = clusters.value.filter(cluster => {
    const matchId = !searchForm.clusterId || cluster.clusterId.toLowerCase().includes(searchForm.clusterId.toLowerCase())
    const matchName = !searchForm.clusterName || cluster.clusterName.toLowerCase().includes(searchForm.clusterName.toLowerCase())
    const matchType = !searchForm.engineType || cluster.engineType === searchForm.engineType
    const matchStatus = !searchForm.status || cluster.status === searchForm.status
    
    return matchId && matchName && matchType && matchStatus
  })
  
  // 重置到第一页
  currentPage.value = 1
  handleCurrentChange()
  
  ElMessage.success(`搜索完成，共找到 ${filteredClusters.value.length} 条记录`)
}

const resetSearch = () => {
  searchForm.clusterId = ''
  searchForm.clusterName = ''
  searchForm.engineType = ''
  searchForm.status = ''
  
  // 重置过滤数据
  filteredClusters.value = clusters.value
  currentPage.value = 1
  handleCurrentChange()
  
  ElMessage.info('集群搜索条件已重置')
}

const handleSizeChange = () => {
  currentPage.value = 1
  handleCurrentChange()
}

const handleCurrentChange = () => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  paginatedClusters.value = filteredClusters.value.slice(start, end)
}

const getProgressColor = (percentage) => {
  if (percentage < 50) return '#67C23A'
  if (percentage < 80) return '#E6A23C'
  return '#F56C6C'
}

// 初始化分页
initPagination()
</script>

<style scoped>
.clusters {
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

.clickable-status {
  cursor: pointer;
  transition: all 0.3s;
}

.clickable-status:hover {
  transform: scale(1.05);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.restore-content {
  max-height: 400px;
  overflow-y: auto;
}

.restore-tip {
  margin-bottom: 15px;
  color: #606266;
  font-size: 14px;
}

.monitor-content {
  padding: 20px 0;
}

.monitor-header {
  margin-bottom: 20px;
  text-align: center;
}

.monitor-stats {
  margin-bottom: 20px;
}

.monitor-card {
  height: 100px;
}

.monitor-stat {
  display: flex;
  align-items: center;
  height: 100%;
}

.stat-icon {
  margin-right: 15px;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 12px;
  color: #909399;
}

.node-status-card {
  margin-top: 20px;
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}
</style> 