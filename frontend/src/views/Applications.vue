<template>
  <div class="applications">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>应用管理</span>
          <div class="header-actions">
            <el-radio-group v-model="viewMode" size="small">
              <el-radio-button label="list">
                <el-icon><List /></el-icon>
                列表式
              </el-radio-button>
              <el-radio-button label="card">
                <el-icon><Grid /></el-icon>
                卡片式
              </el-radio-button>
            </el-radio-group>
            <el-button type="primary" @click="showAddDialog = true">
              <el-icon><Plus /></el-icon>
              应用入驻
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索栏 -->
      <div class="search-bar">
        <el-form :inline="true" :model="searchForm" class="search-form">
          <el-form-item label="应用名称">
            <el-input v-model="searchForm.appName" placeholder="请输入应用名称" clearable />
          </el-form-item>
          <el-form-item label="应用编码">
            <el-input v-model="searchForm.appCode" placeholder="请输入应用编码" clearable />
          </el-form-item>
          <el-form-item label="负责人">
            <el-input v-model="searchForm.owner" placeholder="请输入负责人" clearable />
          </el-form-item>
          <el-form-item label="子系统">
            <el-input v-model="searchForm.subsystem" placeholder="请输入子系统" clearable />
          </el-form-item>
          <el-form-item label="所属部门">
            <el-input v-model="searchForm.department" placeholder="请输入所属部门" clearable />
          </el-form-item>
          <el-form-item class="search-buttons">
            <el-button type="primary" @click="handleSearch">搜索</el-button>
            <el-button @click="resetSearch">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <!-- 应用列表 -->
      <el-table :data="applications" style="width: 100%" v-loading="loading" v-if="viewMode === 'list'" class="applications-table">
        <el-table-column prop="appId" label="应用ID" min-width="120">
          <template #default="scope">
            <el-link type="primary" @click="handleViewDetail(scope.row)">{{ scope.row.appId }}</el-link>
          </template>
        </el-table-column>
        <el-table-column prop="appCode" label="应用编码" min-width="120">
          <template #default="scope">
            <el-link type="primary" @click="handleViewDetail(scope.row)">{{ scope.row.appCode }}</el-link>
          </template>
        </el-table-column>
        <el-table-column prop="appName" label="应用名称" min-width="150">
          <template #default="scope">
            <el-link type="primary" @click="handleViewDetail(scope.row)">{{ scope.row.appName }}</el-link>
          </template>
        </el-table-column>
        <el-table-column prop="subsystem" label="子系统" min-width="120" />
        <el-table-column prop="department" label="所属部门" min-width="120" />
        <el-table-column prop="owner" label="负责人" min-width="100" />
        <el-table-column prop="createTime" label="创建时间" min-width="160" />
        <el-table-column label="引擎集群" min-width="200">
          <template #default="scope">
            <div class="cluster-display">
              <span v-if="getConfiguredClusterNames(scope.row.appId)">
                {{ getConfiguredClusterNames(scope.row.appId) }}
              </span>
              <span v-else class="no-cluster">未配置</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" min-width="80">
          <template #default="scope">
            <el-tag :type="scope.row.status === 'active' ? 'success' : 'danger'">
              {{ scope.row.status === 'active' ? '正常' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="120" fixed="right">
          <template #default="scope">
            <div class="operation-buttons">
              <el-button size="small" @click="handleViewDetail(scope.row)">进入</el-button>
              <el-dropdown @command="(command) => handleOperationCommand(command, scope.row)">
                <el-button size="small">
                  更多<el-icon class="el-icon--right"><arrow-down /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="edit">编辑</el-dropdown-item>
                    <el-dropdown-item command="cluster">引擎集群</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 卡片式展示 -->
      <div class="card-view" v-if="viewMode === 'card'" v-loading="loading">
        <el-row :gutter="20">
          <el-col :span="8" v-for="app in applications" :key="app.appId">
            <el-card class="app-card" shadow="hover">
              <template #header>
                <div class="card-header-content">
                  <span class="app-name" @click="handleViewDetail(app)">{{ app.appName }}</span>
                  <el-tag :type="app.status === 'active' ? 'success' : 'danger'" size="small">
                    {{ app.status === 'active' ? '正常' : '禁用' }}
                  </el-tag>
                </div>
              </template>
              <div class="card-content">
                <div class="info-item">
                  <span class="label">应用ID:</span>
                  <el-link type="primary" @click="handleViewDetail(app)">{{ app.appId }}</el-link>
                </div>
                <div class="info-item">
                  <span class="label">应用编码:</span>
                  <el-link type="primary" @click="handleViewDetail(app)">{{ app.appCode }}</el-link>
                </div>
                <div class="info-item">
                  <span class="label">子系统:</span>
                  <span>{{ app.subsystem }}</span>
                </div>
                <div class="info-item">
                  <span class="label">所属部门:</span>
                  <span>{{ app.department }}</span>
                </div>
                <div class="info-item">
                  <span class="label">负责人:</span>
                  <span>{{ app.owner }}</span>
                </div>
                <div class="info-item">
                  <span class="label">创建时间:</span>
                  <span>{{ app.createTime }}</span>
                </div>
                <div class="info-item">
                  <span class="label">引擎集群:</span>
                  <span v-if="getConfiguredClusterNames(app.appId)" class="cluster-info">
                    {{ getConfiguredClusterNames(app.appId) }}
                  </span>
                  <span v-else class="no-cluster">未配置</span>
                </div>
                <div class="info-item description">
                  <span class="label">描述:</span>
                  <span>{{ app.description }}</span>
                </div>
              </div>
              <template #footer>
                <div class="card-footer">
                  <el-button size="small" type="primary" @click="handleViewDetail(app)">进入</el-button>
                  <el-button size="small" @click="handleEdit(app)">编辑</el-button>
                  <el-button size="small" type="info" @click="handleClusterConfig(app)">引擎集群</el-button>
                </div>
              </template>
            </el-card>
          </el-col>
        </el-row>
      </div>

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

    <!-- 新增/编辑应用对话框 -->
    <el-dialog
      v-model="showAddDialog"
      :title="isEdit ? '编辑应用' : '应用入驻'"
      width="500px"
    >
      <el-form :model="applicationForm" :rules="rules" ref="applicationFormRef" label-width="100px">
        <el-form-item label="应用ID" prop="appId">
          <el-input 
            v-model="applicationForm.appId" 
            placeholder="请输入应用ID" 
            :disabled="isEdit"
            @blur="handleAppIdBlur"
          />
          <div class="form-tip" v-if="!isEdit">
            <el-icon><InfoFilled /></el-icon>
            输入应用ID后可从CMS系统导入应用信息
          </div>
        </el-form-item>
        <el-form-item label="应用名称" prop="appName">
          <el-input v-model="applicationForm.appName" placeholder="请输入应用名称" />
        </el-form-item>
        <el-form-item label="应用编码" prop="appCode">
          <el-input v-model="applicationForm.appCode" placeholder="请输入应用编码" />
        </el-form-item>
        <el-form-item label="负责人" prop="owner">
          <el-input v-model="applicationForm.owner" placeholder="请输入负责人" />
        </el-form-item>
        <el-form-item label="子系统" prop="subsystem">
          <el-input v-model="applicationForm.subsystem" placeholder="请输入子系统" />
        </el-form-item>
        <el-form-item label="所属部门" prop="department">
          <el-input v-model="applicationForm.department" placeholder="请输入所属部门" />
        </el-form-item>
        <el-form-item label="应用描述" prop="description">
          <el-input 
            v-model="applicationForm.description" 
            type="textarea" 
            :rows="3"
            placeholder="请输入应用描述"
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

    <!-- 引擎集群配置对话框 -->
    <el-dialog
      v-model="showClusterDialog"
      title="引擎集群配置"
      width="600px"
    >
      <div class="cluster-config-content">
        <div class="app-info">
          <h4>{{ currentApp.appName }} - 引擎集群配置</h4>
          <p class="app-desc">请选择该应用允许使用的引擎集群：</p>
        </div>
        
        <el-form :model="clusterConfigForm" label-width="120px">
          <el-form-item label="引擎集群">
            <el-checkbox-group v-model="clusterConfigForm.selectedClusters">
              <el-checkbox 
                v-for="cluster in availableClusters" 
                :key="cluster.clusterId" 
                :label="cluster.clusterId"
                :disabled="cluster.status !== 'online'"
              >
                <div class="cluster-option">
                  <span class="cluster-name">{{ cluster.clusterName }}</span>
                  <el-tag 
                    :type="cluster.status === 'online' ? 'success' : 'danger'" 
                    size="small"
                  >
                    {{ cluster.status === 'online' ? '正常' : '异常' }}
                  </el-tag>
                  <span class="cluster-type">
                    {{ getClusterTypeText(cluster.engineType) }}
                  </span>
                </div>
              </el-checkbox>
            </el-checkbox-group>
          </el-form-item>
        </el-form>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showClusterDialog = false">取消</el-button>
          <el-button type="primary" @click="handleClusterSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, InfoFilled, List, Grid, ArrowDown } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const loading = ref(false)
const showAddDialog = ref(false)
const showClusterDialog = ref(false)
const isEdit = ref(false)
const viewMode = ref('list') // 默认列表式展示
const applicationFormRef = ref()
const router = useRouter()

// 引擎集群配置相关
const currentApp = ref({})
const clusterConfigForm = reactive({
  selectedClusters: []
})

// 可用的引擎集群列表
const availableClusters = ref([
  {
    clusterId: 'CLUSTER001',
    clusterName: '公共集群',
    engineType: 'chrome',
    status: 'online'
  },
  {
    clusterId: 'CLUSTER002',
    clusterName: '零售专用集群',
    engineType: 'itext',
    status: 'online'
  },
  {
    clusterId: 'CLUSTER003',
    clusterName: '财务专用集群',
    engineType: 'chrome',
    status: 'offline'
  },
  {
    clusterId: 'CLUSTER004',
    clusterName: '测试集群',
    engineType: 'chrome',
    status: 'online'
  }
])

// 应用与集群的关联关系（模拟数据）
const appClusterMapping = ref({
  'APP001': ['CLUSTER001', 'CLUSTER002'],
  'APP002': ['CLUSTER001'],
  'APP003': ['CLUSTER002', 'CLUSTER004']
})

const searchForm = reactive({
  appName: '',
  appCode: '',
  owner: '',
  subsystem: '',
  department: ''
})

const applicationForm = reactive({
  appId: '',
  appName: '',
  appCode: '',
  owner: '',
  subsystem: '',
  department: '',
  description: ''
})

const rules = {
  appId: [
    { required: true, message: '请输入应用ID', trigger: 'blur' }
  ],
  appName: [
    { required: true, message: '请输入应用名称', trigger: 'blur' }
  ],
  appCode: [
    { required: true, message: '请输入应用编码', trigger: 'blur' }
  ],
  owner: [
    { required: true, message: '请输入负责人', trigger: 'blur' }
  ],
  subsystem: [
    { required: true, message: '请输入子系统', trigger: 'blur' }
  ],
  department: [
    { required: true, message: '请输入所属部门', trigger: 'blur' }
  ]
}

const applications = ref([
  {
    appId: 'APP001',
    appName: '零售系统',
    appCode: 'R001',
    owner: '张三',
    subsystem: '零售业务系统',
    department: '零售部',
    description: '零售业务PDF转换服务',
    createTime: '2024-01-10 10:30:00',
    status: 'active'
  },
  {
    appId: 'APP002',
    appName: '财务系统',
    appCode: 'F001',
    owner: '李四',
    subsystem: '财务管理系统',
    department: '财务部',
    description: '财务文档PDF操作服务',
    createTime: '2024-01-12 14:20:00',
    status: 'active'
  },
  {
    appId: 'APP003',
    appName: '人事系统',
    appCode: 'P001',
    owner: '王五',
    subsystem: '人力资源系统',
    department: '人事部',
    description: '人事管理综合PDF服务',
    createTime: '2024-01-15 09:15:00',
    status: 'active'
  }
])

const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 3
})

const handleSearch = () => {
  // 实现搜索逻辑
  console.log('搜索条件:', searchForm)
}

const resetSearch = () => {
  searchForm.appName = ''
  searchForm.appCode = ''
  searchForm.owner = ''
  searchForm.subsystem = ''
  searchForm.department = ''
}

const handleViewDetail = (row) => {
  // 跳转到应用详情页面
  router.push(`/applications/${row.appId}`)
}

const handleEdit = (row) => {
  isEdit.value = true
  Object.assign(applicationForm, row)
  showAddDialog.value = true
}

const handleViewInterfaces = (row) => {
  // 跳转到接口管理页面，并筛选该应用的接口
  console.log('查看应用接口:', row)
}

const handleSubmit = async () => {
  if (!applicationFormRef.value) return
  
  await applicationFormRef.value.validate((valid) => {
    if (valid) {
      // 实现提交逻辑
      ElMessage.success(isEdit.value ? '编辑成功' : '新增成功')
      showAddDialog.value = false
      resetForm()
    }
  })
}

const resetForm = () => {
  applicationForm.appId = ''
  applicationForm.appName = ''
  applicationForm.appCode = ''
  applicationForm.owner = ''
  applicationForm.subsystem = ''
  applicationForm.department = ''
  applicationForm.description = ''
  isEdit.value = false
}

const handleSizeChange = (val) => {
  pagination.pageSize = val
  // 重新加载数据
}

const handleCurrentChange = (val) => {
  pagination.currentPage = val
  // 重新加载数据
}

const handleAppIdBlur = () => {
  // 实现应用ID输入后的逻辑
  console.log('应用ID输入:', applicationForm.appId)
}

const handleClusterConfig = (row) => {
  currentApp.value = row
  // 获取当前应用已配置的集群
  const configuredClusters = appClusterMapping.value[row.appId] || []
  clusterConfigForm.selectedClusters = [...configuredClusters]
  showClusterDialog.value = true
}

// 获取集群类型显示文本
const getClusterTypeText = (engineType) => {
  switch (engineType) {
    case 'chrome': return 'Chrome引擎'
    case 'itext': return 'iText引擎'
    default: return '未知类型'
  }
}

// 获取应用当前配置的集群名称
const getConfiguredClusterNames = (appId) => {
  const clusterIds = appClusterMapping.value[appId] || []
  return clusterIds.map(id => {
    const cluster = availableClusters.value.find(c => c.clusterId === id)
    return cluster ? cluster.clusterName : id
  }).join(', ')
}

// 提交集群配置
const handleClusterSubmit = () => {
  // 保存应用与集群的关联关系
  appClusterMapping.value[currentApp.value.appId] = clusterConfigForm.selectedClusters
  
  const clusterCount = clusterConfigForm.selectedClusters.length
  const message = clusterCount > 0 
    ? `已为应用 "${currentApp.value.appName}" 配置 ${clusterCount} 个引擎集群`
    : `已清除应用 "${currentApp.value.appName}" 的引擎集群配置`
  
  ElMessage.success(message)
  showClusterDialog.value = false
  
  // 重置表单
  clusterConfigForm.selectedClusters = []
}

const handleOperationCommand = (command, row) => {
  if (command === 'edit') {
    handleEdit(row)
  } else if (command === 'cluster') {
    handleClusterConfig(row)
  }
}

onMounted(() => {
  // 加载应用列表数据
})
</script>

<style scoped>
.applications {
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
  gap: 20px;
}

.search-bar {
  margin-bottom: 20px;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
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

.form-tip {
  margin-top: 5px;
  font-size: 0.8em;
  color: #909399;
}

.card-view {
  margin-top: 20px;
}

.app-card {
  margin-bottom: 20px;
}

.card-header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.app-name {
  cursor: pointer;
  color: #409eff;
  font-weight: bold;
}

.app-name:hover {
  color: #66b1ff;
  text-decoration: underline;
}

.card-content {
  padding: 10px 0;
}

.info-item {
  margin-bottom: 10px;
  display: flex;
  align-items: center;
}

.info-item .label {
  font-weight: bold;
  min-width: 80px;
  margin-right: 10px;
}

.info-item.description {
  flex-direction: column;
  align-items: flex-start;
}

.info-item.description .label {
  margin-bottom: 5px;
}

.card-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
}

.cluster-config-content {
  padding: 20px 0;
}

.app-info {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #ebeef5;
}

.app-info h4 {
  margin: 0 0 10px 0;
  color: #303133;
  font-size: 16px;
}

.app-desc {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.cluster-option {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: 5px;
}

.cluster-name {
  font-weight: 500;
  color: #303133;
}

.cluster-type {
  color: #909399;
  font-size: 12px;
}

.cluster-display {
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.no-cluster {
  color: #909399;
  font-style: italic;
}

.cluster-info {
  color: #409eff;
  font-weight: 500;
}

.operation-buttons {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}

.operation-buttons .el-button {
  flex-shrink: 0;
}

.operation-buttons .el-dropdown {
  flex-shrink: 0;
}

.applications-table {
  width: 100%;
}

.applications-table .el-table__fixed-right {
  box-shadow: -2px 0 8px rgba(0, 0, 0, 0.1);
}

.applications-table .el-table__fixed-right-patch {
  background-color: #f5f7fa;
}

/* 确保下拉菜单在固定列中正常显示 */
.applications-table .el-dropdown {
  z-index: 2000;
}

.applications-table .el-dropdown-menu {
  z-index: 2001;
}
</style> 