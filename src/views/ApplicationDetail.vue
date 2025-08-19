<template>
  <div class="application-detail">
    <!-- 应用基本信息 -->
    <el-card class="app-info-card">
      <template #header>
        <div class="card-header">
          <span>应用详情</span>
          <div class="header-actions">
            <el-button type="warning" size="small">
              <el-icon><Refresh /></el-icon>
              同步CMS
            </el-button>
            <el-button @click="$router.push('/applications')" type="primary" size="small">
              <el-icon><Back /></el-icon>
              返回应用列表
            </el-button>
          </div>
        </div>
      </template>
      
      <el-descriptions :column="3" border>
        <el-descriptions-item label="应用ID">{{ appInfo.appId }}</el-descriptions-item>
        <el-descriptions-item label="应用编码">{{ appInfo.appCode }}</el-descriptions-item>
        <el-descriptions-item label="应用名称">{{ appInfo.appName }}</el-descriptions-item>
        <el-descriptions-item label="子系统">{{ appInfo.subsystem }}</el-descriptions-item>
        <el-descriptions-item label="所属部门">{{ appInfo.department }}</el-descriptions-item>
        <el-descriptions-item label="负责人">{{ appInfo.owner }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag type="success">已入驻</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{ appInfo.createTime }}</el-descriptions-item>
        <el-descriptions-item label="应用描述" :span="3">{{ appInfo.description }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- 页签管理 -->
    <el-card class="tab-card">
      <el-tabs v-model="activeTab" type="card">
        <el-tab-pane label="Token管理" name="interfaces">
          <div class="tab-content">
            <div class="tab-header">
              <h3>Token列表</h3>
              <div class="tab-actions">
                <el-button type="warning" @click="handleRestoreInterfaces">
                  <el-icon><RefreshLeft /></el-icon>
                  恢复
                </el-button>
                <el-button type="primary" @click="showAddInterfaceDialog = true">
                  <el-icon><Plus /></el-icon>
                  新增Token
                </el-button>
              </div>
            </div>

            <!-- 接口搜索栏 -->
            <div class="search-bar">
              <el-form :inline="true" :model="interfaceSearchForm" class="search-form">
                <el-form-item label="TokenId">
                  <el-input v-model="interfaceSearchForm.interfaceId" placeholder="请输入TokenId" clearable />
                </el-form-item>
                <el-form-item label="接口类型">
                  <el-select v-model="interfaceSearchForm.interfaceType" placeholder="请选择接口类型" clearable style="width: 180px">
                    <el-option label="chrome" value="chrome" />
                    <el-option label="itext" value="itext" />
                    <el-option label="基础SDK" value="basic_sdk" />
                  </el-select>
                </el-form-item>
                <el-form-item label="引擎集群">
                  <el-select v-model="interfaceSearchForm.clusterName" placeholder="请选择引擎集群" clearable style="width: 150px">
                    <el-option 
                      v-for="cluster in clusters" 
                      :key="cluster.clusterId" 
                      :label="cluster.clusterName" 
                      :value="cluster.clusterName" 
                    />
                  </el-select>
                </el-form-item>
                <el-form-item label="状态">
                  <el-select v-model="interfaceSearchForm.status" placeholder="请选择状态" clearable style="width: 120px">
                    <el-option label="初始" value="initial" />
                    <el-option label="已上架" value="online" />
                    <el-option label="下架中" value="offline_processing" />
                    <el-option label="已下架" value="offline" />
                  </el-select>
                </el-form-item>
                <el-form-item class="search-buttons">
                  <el-button type="primary" @click="handleInterfaceSearch">搜索</el-button>
                  <el-button @click="resetInterfaceSearch">重置</el-button>
                </el-form-item>
              </el-form>
            </div>
            
            <el-table :data="paginatedInterfaces" style="width: 100%" v-loading="loading">
              <el-table-column prop="interfaceId" label="TokenId" width="120" />
              <el-table-column prop="interfaceType" label="接口类型" width="180">
                <template #default="scope">
                  <el-tag v-if="scope.row.interfaceType === 'chrome'" type="primary">
                    chrome
                  </el-tag>
                  <el-tag v-else-if="scope.row.interfaceType === 'itext'" type="success">
                    itext
                  </el-tag>
                  <el-tag v-else type="warning">基础SDK</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="clusterName" label="引擎集群" width="150" />
              <el-table-column prop="description" label="描述" />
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
              <el-table-column label="操作" width="320">
                <template #default="scope">
                  <el-tooltip 
                    :content="getEditTooltip(scope.row.status)" 
                    placement="top" 
                    :disabled="canEdit(scope.row.status)"
                  >
                    <el-button 
                      size="small" 
                      @click="handleEditInterface(scope.row)"
                      :disabled="!canEdit(scope.row.status)"
                    >编辑</el-button>
                  </el-tooltip>
                  <el-button 
                    size="small" 
                    type="success"
                    @click="handleOnlineInterface(scope.row)"
                    v-if="canOnline(scope.row.status)"
                  >上架</el-button>
                  <el-button 
                    size="small" 
                    type="warning"
                    @click="handleOfflineInterface(scope.row)"
                    v-if="canOffline(scope.row.status)"
                  >下架</el-button>
                  <el-button 
                    size="small" 
                    type="danger"
                    @click="handleConfirmOfflineInterface(scope.row)"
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
                      @click="handleDeleteInterface(scope.row)"
                      :disabled="!canDelete(scope.row.status)"
                    >删除</el-button>
                  </el-tooltip>
                  <el-button size="small" type="info" @click="handleViewToken(scope.row)">
                    查看Token
                  </el-button>
                </template>
              </el-table-column>
            </el-table>

            <!-- 接口分页组件 -->
            <div class="pagination-container">
              <el-pagination
                v-model:current-page="interfaceCurrentPage"
                v-model:page-size="interfacePageSize"
                :page-sizes="[10, 20, 50, 100]"
                :total="filteredInterfaces.length"
                layout="total, sizes, prev, pager, next, jumper"
                @size-change="handleInterfaceSizeChange"
                @current-change="handleInterfaceCurrentChange"
              />
            </div>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="模板管理" name="templates">
          <div class="tab-content">
            <div class="tab-header">
              <h3>模板列表</h3>
              <div class="tab-actions">
                <el-button type="warning" @click="handleRestoreTemplates">
                  <el-icon><RefreshLeft /></el-icon>
                  恢复
                </el-button>
                <el-button type="primary" @click="showAddTemplateDialog = true">
                  <el-icon><Plus /></el-icon>
                  新增模板
                </el-button>
              </div>
            </div>

            <!-- 模板搜索栏 -->
            <div class="search-bar">
              <el-form :inline="true" :model="templateSearchForm" class="search-form">
                <el-form-item label="模板ID">
                  <el-input v-model="templateSearchForm.templateId" placeholder="请输入模板ID" clearable />
                </el-form-item>
                <el-form-item label="模板名称">
                  <el-input v-model="templateSearchForm.templateName" placeholder="请输入模板名称" clearable />
                </el-form-item>
                <el-form-item label="模板类型">
                  <el-select v-model="templateSearchForm.templateType" placeholder="请选择模板类型" clearable style="width: 150px">
                    <el-option label="Thymeleaf" value="thymeleaf" />
                    <el-option label="Freemarker" value="freemarker" />
                  </el-select>
                </el-form-item>
                <el-form-item label="状态">
                  <el-select v-model="templateSearchForm.status" placeholder="请选择状态" clearable style="width: 120px">
                    <el-option label="初始" value="initial" />
                    <el-option label="已上架" value="online" />
                    <el-option label="下架中" value="offline_processing" />
                    <el-option label="已下架" value="offline" />
                  </el-select>
                </el-form-item>
                <el-form-item class="search-buttons">
                  <el-button type="primary" @click="handleTemplateSearch">搜索</el-button>
                  <el-button @click="resetTemplateSearch">重置</el-button>
                </el-form-item>
              </el-form>
            </div>
            
            <el-table :data="paginatedTemplates" style="width: 100%" v-loading="loading">
              <el-table-column prop="templateId" label="模板ID" width="120" />
              <el-table-column prop="templateName" label="模板名称" width="200" />
              <el-table-column prop="templateType" label="模板类型" width="150">
                <template #default="scope">
                  <el-tag v-if="scope.row.templateType === 'thymeleaf'" type="primary">
                    Thymeleaf
                  </el-tag>
                  <el-tag v-else-if="scope.row.templateType === 'freemarker'" type="success">
                    Freemarker
                  </el-tag>
                  <el-tag v-else type="info">未知类型</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="storageId" label="存储ID" width="150" />
              <el-table-column prop="description" label="模板说明" />
              <el-table-column prop="status" label="状态" width="120">
                <template #default="scope">
                  <el-tag 
                    :type="getStatusType(scope.row.status)"
                    :class="{ 'clickable-status': scope.row.status === 'offline_processing' }"
                    @click="handleQuickOfflineTemplate(scope.row)"
                  >
                    {{ getStatusText(scope.row.status, scope.row.offlineStartTime) }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="createTime" label="创建时间" width="180" />
              <el-table-column label="操作" width="280">
                <template #default="scope">
                  <el-button size="small" @click="handlePreviewTemplate(scope.row)">预览</el-button>
                  <el-tooltip 
                    :content="getEditTooltip(scope.row.status)" 
                    placement="top" 
                    :disabled="canEdit(scope.row.status)"
                  >
                    <el-button 
                      size="small" 
                      @click="handleEditTemplate(scope.row)"
                      :disabled="!canEdit(scope.row.status)"
                    >编辑</el-button>
                  </el-tooltip>
                  <el-button 
                    size="small" 
                    type="success"
                    @click="handleOnlineTemplate(scope.row)"
                    v-if="canOnline(scope.row.status)"
                  >上架</el-button>
                  <el-button 
                    size="small" 
                    type="warning"
                    @click="handleOfflineTemplate(scope.row)"
                    v-if="canOffline(scope.row.status)"
                  >下架</el-button>
                  <el-button 
                    size="small" 
                    type="danger"
                    @click="handleConfirmOfflineTemplate(scope.row)"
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
                      @click="handleDeleteTemplate(scope.row)"
                      :disabled="!canDelete(scope.row.status)"
                    >删除</el-button>
                  </el-tooltip>
                </template>
              </el-table-column>
            </el-table>

            <!-- 模板分页组件 -->
            <div class="pagination-container">
              <el-pagination
                v-model:current-page="templateCurrentPage"
                v-model:page-size="templatePageSize"
                :page-sizes="[10, 20, 50, 100]"
                :total="filteredTemplates.length"
                layout="total, sizes, prev, pager, next, jumper"
                @size-change="handleTemplateSizeChange"
                @current-change="handleTemplateCurrentChange"
              />
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 新增接口对话框 -->
    <el-dialog v-model="showAddInterfaceDialog" title="新增Token" width="500px">
      <el-form :model="interfaceForm" :rules="interfaceRules" ref="interfaceFormRef" label-width="120px">
        <el-form-item label="接口类型" prop="interfaceType">
          <el-select v-model="interfaceForm.interfaceType" placeholder="请选择接口类型" style="width: 100%">
            <el-option label="chrome" value="chrome" />
            <el-option label="itext" value="itext" />
            <el-option label="基础SDK" value="basic_sdk" />
          </el-select>
        </el-form-item>
        <el-form-item label="引擎集群" prop="clusterId">
          <el-select v-model="interfaceForm.clusterId" placeholder="请选择引擎集群" style="width: 100%">
            <el-option 
              v-for="cluster in clusters" 
              :key="cluster.clusterId" 
              :label="cluster.clusterName" 
              :value="cluster.clusterId" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="接口描述" prop="description">
          <el-input 
            v-model="interfaceForm.description" 
            type="textarea" 
            :rows="3"
            placeholder="请输入接口描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showAddInterfaceDialog = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitInterface">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 新增模板对话框 -->
    <el-dialog v-model="showAddTemplateDialog" title="新增模板" width="500px">
      <el-form :model="templateForm" :rules="templateRules" ref="templateFormRef" label-width="100px">
        <el-form-item label="模板名称" prop="templateName">
          <el-input v-model="templateForm.templateName" placeholder="请输入模板名称" />
        </el-form-item>
        <el-form-item label="模板类型" prop="templateType">
          <el-select v-model="templateForm.templateType" placeholder="请选择模板类型" style="width: 100%">
            <el-option label="Thymeleaf" value="thymeleaf" />
            <el-option label="Freemarker" value="freemarker" />
          </el-select>
        </el-form-item>
        <el-form-item label="模板文件" prop="templateFile">
          <el-upload
            class="upload-demo"
            drag
            action="#"
            :auto-upload="false"
            :on-change="handleFileChange"
            accept=".html,.htm,.xml"
          >
            <el-icon class="el-icon--upload"><upload-filled /></el-icon>
            <div class="el-upload__text">
              将文件拖到此处，或<em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                只能上传html/htm/xml文件，且不超过10MB（非必填）
              </div>
            </template>
          </el-upload>
        </el-form-item>
        <el-form-item label="模板说明" prop="description">
          <el-input 
            v-model="templateForm.description" 
            type="textarea" 
            :rows="3"
            placeholder="请输入模板说明"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showAddTemplateDialog = false">取消</el-button>
          <el-button type="primary" @click="handleSubmitTemplate">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 编辑接口对话框 -->
    <el-dialog v-model="showEditInterfaceDialog" title="编辑Token" width="500px">
      <el-form :model="editInterfaceForm" :rules="interfaceRules" ref="editInterfaceFormRef" label-width="120px">
        <el-form-item label="接口类型" prop="interfaceType">
          <el-select v-model="editInterfaceForm.interfaceType" placeholder="请选择接口类型" style="width: 100%">
            <el-option label="chrome" value="chrome" />
            <el-option label="itext" value="itext" />
            <el-option label="基础SDK" value="basic_sdk" />
          </el-select>
        </el-form-item>
        <el-form-item label="引擎集群" prop="clusterId">
          <el-select v-model="editInterfaceForm.clusterId" placeholder="请选择引擎集群" style="width: 100%">
            <el-option 
              v-for="cluster in clusters" 
              :key="cluster.clusterId" 
              :label="cluster.clusterName" 
              :value="cluster.clusterId" 
            />
          </el-select>
        </el-form-item>
        <el-form-item label="接口描述" prop="description">
          <el-input 
            v-model="editInterfaceForm.description" 
            type="textarea" 
            :rows="3"
            placeholder="请输入接口描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showEditInterfaceDialog = false">取消</el-button>
          <el-button type="primary" @click="handleUpdateInterface">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 编辑模板对话框 -->
    <el-dialog v-model="showEditTemplateDialog" title="编辑模板" width="500px">
      <el-form :model="editTemplateForm" :rules="templateRules" ref="editTemplateFormRef" label-width="100px">
        <el-form-item label="模板名称" prop="templateName">
          <el-input v-model="editTemplateForm.templateName" placeholder="请输入模板名称" />
        </el-form-item>
        <el-form-item label="模板类型" prop="templateType">
          <el-select v-model="editTemplateForm.templateType" placeholder="请选择模板类型" style="width: 100%">
            <el-option label="Thymeleaf" value="thymeleaf" />
            <el-option label="Freemarker" value="freemarker" />
          </el-select>
        </el-form-item>
        <el-form-item label="模板文件" prop="templateFile">
          <el-upload
            class="upload-demo"
            drag
            action="#"
            :auto-upload="false"
            :on-change="handleFileChange"
            accept=".html,.htm,.xml"
          >
            <el-icon class="el-icon--upload"><upload-filled /></el-icon>
            <div class="el-upload__text">
              将文件拖到此处，或<em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                只能上传html/htm/xml文件，且不超过10MB（非必填）
              </div>
            </template>
          </el-upload>
        </el-form-item>
        <el-form-item label="模板说明" prop="description">
          <el-input 
            v-model="editTemplateForm.description" 
            type="textarea" 
            :rows="3"
            placeholder="请输入模板说明"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showEditTemplateDialog = false">取消</el-button>
          <el-button type="primary" @click="handleUpdateTemplate">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 恢复接口选择对话框 -->
    <el-dialog v-model="showRestoreInterfaceDialog" title="选择要恢复的Token" width="600px">
      <div class="restore-content">
        <p class="restore-tip">请选择要恢复的Token，恢复后状态将变为初始状态：</p>
        <el-table 
          :data="deletedInterfaces" 
          style="width: 100%" 
          @selection-change="restoreInterfaceSelection = $event"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="interfaceId" label="TokenId" width="120" />
          <el-table-column prop="interfaceType" label="接口类型" width="180">
            <template #default="scope">
              <el-tag v-if="scope.row.interfaceType === 'chrome'" type="primary">
                chrome
              </el-tag>
              <el-tag v-else-if="scope.row.interfaceType === 'itext'" type="success">
                itext
              </el-tag>
              <el-tag v-else type="warning">基础SDK</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="clusterName" label="引擎集群" width="150" />
          <el-table-column prop="description" label="描述" />
          <el-table-column prop="deletedTime" label="删除时间" width="160" />
        </el-table>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showRestoreInterfaceDialog = false">取消</el-button>
          <el-button 
            type="primary" 
            @click="handleConfirmRestoreInterfaces"
            :disabled="restoreInterfaceSelection.length === 0"
          >
            恢复选中项 ({{ restoreInterfaceSelection.length }})
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 恢复模板选择对话框 -->
    <el-dialog v-model="showRestoreTemplateDialog" title="选择要恢复的模板" width="600px">
      <div class="restore-content">
        <p class="restore-tip">请选择要恢复的模板，恢复后状态将变为初始状态：</p>
        <el-table 
          :data="deletedTemplates" 
          style="width: 100%" 
          @selection-change="restoreTemplateSelection = $event"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="templateId" label="模板ID" width="120" />
          <el-table-column prop="templateName" label="模板名称" width="150" />
          <el-table-column prop="templateType" label="模板类型" width="120">
            <template #default="scope">
              <el-tag v-if="scope.row.templateType === 'thymeleaf'" type="primary">
                Thymeleaf
              </el-tag>
              <el-tag v-else-if="scope.row.templateType === 'freemarker'" type="success">
                Freemarker
              </el-tag>
              <el-tag v-else type="info">未知类型</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="description" label="模板说明" />
          <el-table-column prop="deletedTime" label="删除时间" width="160" />
        </el-table>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showRestoreTemplateDialog = false">取消</el-button>
          <el-button 
            type="primary" 
            @click="handleConfirmRestoreTemplates"
            :disabled="restoreTemplateSelection.length === 0"
          >
            恢复选中项 ({{ restoreTemplateSelection.length }})
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Back, Plus, Refresh, UploadFilled, RefreshLeft } from '@element-plus/icons-vue'

const route = useRoute()
const loading = ref(false)
const activeTab = ref('interfaces')
const showAddInterfaceDialog = ref(false)
const showAddTemplateDialog = ref(false)
const showEditInterfaceDialog = ref(false)
const showEditTemplateDialog = ref(false)
const showRestoreInterfaceDialog = ref(false)
const showRestoreTemplateDialog = ref(false)
const interfaceFormRef = ref()
const templateFormRef = ref()
const editInterfaceFormRef = ref()
const editTemplateFormRef = ref()

// 应用信息
const appInfo = ref({
  appId: '',
  appCode: '',
  appName: '',
  subsystem: '',
  department: '',
  owner: '',
  createTime: '',
  description: ''
})

// 接口数据
const interfaces = ref([
  {
    interfaceId: 'INT001',
    interfaceType: 'chrome',
    clusterName: '公共集群',
    description: 'Chrome引擎接口',
    status: 'online', // online: 已上架, offline: 已下架, initial: 初始, offline_processing: 下架中
    createTime: '2024-01-10 10:30:00',
    offlineStartTime: null // 开始下架的时间
  }
])

// 已删除的接口数据（用于恢复功能）
const deletedInterfaces = ref([
  {
    interfaceId: 'INT002',
    interfaceType: 'itext',
    clusterName: '零售专用集群',
    description: 'iText引擎接口',
    status: 'offline',
    createTime: '2024-01-08 14:20:00',
    offlineStartTime: null,
    deletedTime: '2024-01-15 16:30:00'
  },
  {
    interfaceId: 'INT003',
    interfaceType: 'basic_sdk',
    clusterName: '财务专用集群',
    description: '基础SDK接口',
    status: 'offline',
    createTime: '2024-01-05 09:15:00',
    offlineStartTime: null,
    deletedTime: '2024-01-12 11:45:00'
  }
])

// 模板数据
const templates = ref([
  {
    templateId: 'TEMP001',
    templateName: '示例模板',
    templateType: 'thymeleaf', // thymeleaf, freemarker
    storageId: 'STORAGE001',
    description: '这是一个示例模板',
    status: 'online', // online: 已上架, offline: 已下架, initial: 初始, offline_processing: 下架中
    createTime: '2024-01-10 10:30:00',
    offlineStartTime: null // 开始下架的时间
  }
])

// 已删除的模板数据（用于恢复功能）
const deletedTemplates = ref([
  {
    templateId: 'TEMP002',
    templateName: '零售模板',
    templateType: 'freemarker',
    storageId: 'STORAGE002',
    description: '零售业务专用模板',
    status: 'offline',
    createTime: '2024-01-08 14:20:00',
    offlineStartTime: null,
    deletedTime: '2024-01-15 16:30:00'
  },
  {
    templateId: 'TEMP003',
    templateName: '财务模板',
    templateType: 'thymeleaf',
    storageId: 'STORAGE003',
    description: '财务业务专用模板',
    status: 'offline',
    createTime: '2024-01-05 09:15:00',
    offlineStartTime: null,
    deletedTime: '2024-01-12 11:45:00'
  }
])

// 集群数据
const clusters = ref([
  { clusterId: 'CLUSTER001', clusterName: '公共集群' },
  { clusterId: 'CLUSTER002', clusterName: '零售专用集群' },
  { clusterId: 'CLUSTER003', clusterName: '财务专用集群' },
  { clusterId: 'CLUSTER004', clusterName: '本地' }
])

// 表单数据
const interfaceForm = reactive({
  interfaceType: '',
  clusterId: '',
  description: ''
})

const templateForm = reactive({
  templateName: '',
  templateType: 'thymeleaf', // 默认选择Thymeleaf
  templateFile: null,
  description: ''
})

const editInterfaceForm = reactive({
  interfaceId: '',
  interfaceType: '',
  clusterId: '',
  description: ''
})

const editTemplateForm = reactive({
  templateId: '',
  templateName: '',
  templateType: 'thymeleaf', // 默认选择Thymeleaf
  templateFile: null,
  description: ''
})

// 恢复选择的数据
const restoreInterfaceSelection = ref([])
const restoreTemplateSelection = ref([])

// 接口分页相关
const interfaceCurrentPage = ref(1)
const interfacePageSize = ref(10)
const paginatedInterfaces = ref([])
const filteredInterfaces = ref([])

// 模板分页相关
const templateCurrentPage = ref(1)
const templatePageSize = ref(10)
const paginatedTemplates = ref([])
const filteredTemplates = ref([])

// 搜索表单数据
const interfaceSearchForm = reactive({
  interfaceId: '',
  interfaceType: '',
  clusterName: '',
  status: ''
})

const templateSearchForm = reactive({
  templateId: '',
  templateName: '',
  templateType: '',
  status: ''
})

// 验证规则
const interfaceRules = {
  interfaceType: [
    { required: true, message: '请选择接口类型', trigger: 'change' }
  ],
  clusterId: [
    { required: true, message: '请选择引擎集群', trigger: 'change' }
  ]
}

const templateRules = {
  templateName: [
    { required: true, message: '请输入模板名称', trigger: 'blur' }
  ],
  templateType: [
    { required: true, message: '请选择模板类型', trigger: 'change' }
  ]
}

// 加载应用信息
const loadAppInfo = () => {
  const appId = route.params.appId
  // 模拟数据
  appInfo.value = {
    appId: appId,
    appCode: 'APP' + appId.slice(-3),
    appName: '示例应用',
    subsystem: '零售系统',
    department: '零售部门',
    owner: '张三',
    createTime: '2024-01-10 10:30:00',
    description: '这是一个示例应用的描述信息'
  }
}

// 加载接口数据
const loadInterfaces = () => {
  const appId = route.params.appId
  interfaces.value = [
    {
      interfaceId: 'INT001',
      interfaceType: 'chrome',
      clusterName: '公共集群',
      description: 'Chrome引擎接口',
      status: 'online',
      createTime: '2024-01-10 10:30:00'
    }
  ]
}

// 加载模板数据
const loadTemplates = () => {
  const appId = route.params.appId
  templates.value = [
    {
      templateId: 'TEMP001',
      templateName: '示例模板',
      templateType: 'thymeleaf', // thymeleaf, freemarker
      storageId: 'STORAGE001',
      description: '这是一个示例模板',
      status: 'online',
      createTime: '2024-01-10 10:30:00'
    }
  ]
}

// 接口相关操作
const handleEditInterface = (row) => {
  // 填充编辑表单数据
  editInterfaceForm.interfaceType = row.interfaceType
  editInterfaceForm.clusterId = clusters.value.find(c => c.clusterName === row.clusterName)?.clusterId || ''
  editInterfaceForm.description = row.description
  
  // 保存当前编辑的接口ID
  editInterfaceForm.interfaceId = row.interfaceId
  
  // 显示编辑对话框
  showEditInterfaceDialog.value = true
}

const handleOnlineInterface = (row) => {
  ElMessageBox.confirm(
    `确定要上架Token "${row.interfaceId}" 吗？`,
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

const handleOfflineInterface = (row) => {
  ElMessageBox.confirm(
    `确定要下架Token "${row.interfaceId}" 吗？Token将进入10天静默期。`,
    '确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    row.status = 'offline_processing'
    row.offlineStartTime = new Date().toISOString()
    ElMessage.success('Token已进入下架流程，10天后可确认下架')
  })
}

const handleConfirmOfflineInterface = (row) => {
  ElMessageBox.confirm(
    `确定要确认下架Token "${row.interfaceId}" 吗？此操作不可撤销。`,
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

const handleViewToken = (row) => {
  console.log('查看Token:', row)
}

const handleQuickOffline = (row) => {
  if (row.status === 'offline_processing') {
    ElMessageBox.confirm(
      `确定要快速结束Token "${row.interfaceId}" 的静默期吗？此操作将直接将其状态改为已下架。`,
      '快速结束静默期',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    ).then(() => {
      row.status = 'offline'
      row.offlineStartTime = null
      ElMessage.success('静默期已结束，Token状态已改为已下架')
    })
  }
}

const handleDeleteInterface = (row) => {
  ElMessageBox.confirm(
    `确定要删除Token "${row.interfaceId}" 吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    // 将接口移到已删除列表
    const deletedInterface = {
      ...row,
      deletedTime: new Date().toLocaleString('zh-CN')
    }
    deletedInterfaces.value.push(deletedInterface)
    
    // 从接口列表中删除
    const index = interfaces.value.findIndex(item => item.interfaceId === row.interfaceId)
    if (index > -1) {
      interfaces.value.splice(index, 1)
      
      // 更新分页数据
      if (filteredInterfaces.value === interfaces.value) {
        handleInterfaceCurrentChange()
      } else {
        // 如果当前有搜索过滤，需要重新搜索
        handleInterfaceSearch()
      }
      
      ElMessage.success('删除成功')
    }
  })
}

const handleUpdateInterface = async () => {
  if (!editInterfaceFormRef.value) return
  
  await editInterfaceFormRef.value.validate((valid) => {
    if (valid) {
      // 获取集群名称
      const selectedCluster = clusters.value.find(c => c.clusterId === editInterfaceForm.clusterId)
      
      // 更新接口数据
      const interfaceIndex = interfaces.value.findIndex(item => item.interfaceId === editInterfaceForm.interfaceId)
      if (interfaceIndex > -1) {
        interfaces.value[interfaceIndex].interfaceType = editInterfaceForm.interfaceType
        interfaces.value[interfaceIndex].clusterName = selectedCluster ? selectedCluster.clusterName : ''
        interfaces.value[interfaceIndex].description = editInterfaceForm.description
      }
      
      ElMessage.success('接口更新成功')
      showEditInterfaceDialog.value = false
      
      // 重置编辑表单
      editInterfaceForm.interfaceType = ''
      editInterfaceForm.clusterId = ''
      editInterfaceForm.description = ''
      editInterfaceForm.interfaceId = ''
    }
  })
}

// 模板相关操作
const handlePreviewTemplate = (row) => {
  console.log('预览模板:', row)
}

const handleEditTemplate = (row) => {
  // 填充编辑表单数据
  editTemplateForm.templateName = row.templateName
  editTemplateForm.templateType = row.templateType
  editTemplateForm.description = row.description
  
  // 保存当前编辑的模板ID
  editTemplateForm.templateId = row.templateId
  
  // 显示编辑对话框
  showEditTemplateDialog.value = true
}

const handleOnlineTemplate = (row) => {
  ElMessageBox.confirm(
    `确定要上架模板 "${row.templateName}" 吗？`,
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

const handleOfflineTemplate = (row) => {
  ElMessageBox.confirm(
    `确定要下架模板 "${row.templateName}" 吗？模板将进入10天静默期。`,
    '确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    row.status = 'offline_processing'
    row.offlineStartTime = new Date().toISOString()
    ElMessage.success('模板已进入下架流程，10天后可确认下架')
  })
}

const handleConfirmOfflineTemplate = (row) => {
  ElMessageBox.confirm(
    `确定要确认下架模板 "${row.templateName}" 吗？此操作不可撤销。`,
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

const handleQuickOfflineTemplate = (row) => {
  if (row.status === 'offline_processing') {
    ElMessageBox.confirm(
      `确定要快速结束模板 "${row.templateName}" 的静默期吗？此操作将直接将其状态改为已下架。`,
      '快速结束静默期',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    ).then(() => {
      row.status = 'offline'
      row.offlineStartTime = null
      ElMessage.success('静默期已结束，模板状态已改为已下架')
    })
  }
}

const handleDeleteTemplate = (row) => {
  ElMessageBox.confirm(
    `确定要删除模板 "${row.templateName}" 吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    // 将模板移到已删除列表
    const deletedTemplate = {
      ...row,
      deletedTime: new Date().toLocaleString('zh-CN')
    }
    deletedTemplates.value.push(deletedTemplate)
    
    // 从模板列表中删除
    const index = templates.value.findIndex(item => item.templateId === row.templateId)
    if (index > -1) {
      templates.value.splice(index, 1)
      
      // 更新分页数据
      if (filteredTemplates.value === templates.value) {
        handleTemplateCurrentChange()
      } else {
        // 如果当前有搜索过滤，需要重新搜索
        handleTemplateSearch()
      }
      
      ElMessage.success('删除成功')
    }
  })
}

const handleUpdateTemplate = async () => {
  if (!editTemplateFormRef.value) return
  
  await editTemplateFormRef.value.validate((valid) => {
    if (valid) {
      // 更新模板数据
      const templateIndex = templates.value.findIndex(item => item.templateId === editTemplateForm.templateId)
      if (templateIndex > -1) {
        templates.value[templateIndex].templateName = editTemplateForm.templateName
        templates.value[templateIndex].templateType = editTemplateForm.templateType
        templates.value[templateIndex].description = editTemplateForm.description
      }
      
      ElMessage.success('模板更新成功')
      showEditTemplateDialog.value = false
      
      // 重置编辑表单
      editTemplateForm.templateName = ''
      editTemplateForm.templateType = 'thymeleaf'
      editTemplateForm.templateFile = null
      editTemplateForm.description = ''
      editTemplateForm.templateId = ''
    }
  })
}

const handleFileChange = (file) => {
  templateForm.templateFile = file
}

const handleSubmitInterface = async () => {
  if (!interfaceFormRef.value) return
  
  await interfaceFormRef.value.validate((valid) => {
    if (valid) {
      // 生成新的接口ID
      const newInterfaceId = 'INT' + String(interfaces.value.length + 1).padStart(3, '0')
      
      // 获取集群名称
      const selectedCluster = clusters.value.find(c => c.clusterId === interfaceForm.clusterId)
      
      // 创建新接口对象
      const newInterface = {
        interfaceId: newInterfaceId,
        interfaceType: interfaceForm.interfaceType,
        clusterName: selectedCluster ? selectedCluster.clusterName : '',
        description: interfaceForm.description,
        status: 'initial', // 初始状态
        createTime: new Date().toLocaleString('zh-CN'),
        offlineStartTime: null
      }
      
      // 添加到接口列表
      interfaces.value.push(newInterface)
      
      // 更新分页数据
      if (filteredInterfaces.value === interfaces.value) {
        handleInterfaceCurrentChange()
      }
      
      ElMessage.success('Token新增成功')
      showAddInterfaceDialog.value = false
      
      // 重置表单
      interfaceForm.interfaceType = ''
      interfaceForm.clusterId = ''
      interfaceForm.description = ''
    }
  })
}

const handleSubmitTemplate = async () => {
  if (!templateFormRef.value) return
  
  await templateFormRef.value.validate((valid) => {
    if (valid) {
      // 生成新的模板ID
      const newTemplateId = 'TEMP' + String(templates.value.length + 1).padStart(3, '0')
      
      // 生成存储ID
      const newStorageId = 'STORAGE' + String(templates.value.length + 1).padStart(3, '0')
      
      // 创建新模板对象
      const newTemplate = {
        templateId: newTemplateId,
        templateName: templateForm.templateName,
        templateType: templateForm.templateType,
        storageId: newStorageId,
        description: templateForm.description,
        status: 'initial', // 初始状态
        createTime: new Date().toLocaleString('zh-CN'),
        offlineStartTime: null
      }
      
      // 添加到模板列表
      templates.value.push(newTemplate)
      
      // 更新分页数据
      if (filteredTemplates.value === templates.value) {
        handleTemplateCurrentChange()
      }
      
      ElMessage.success('模板新增成功')
      showAddTemplateDialog.value = false
      
      // 重置表单
      templateForm.templateName = ''
      templateForm.templateType = 'thymeleaf'
      templateForm.templateFile = null
      templateForm.description = ''
    }
  })
}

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

// 检查是否可以编辑/删除
const canEdit = (status) => {
  return status === 'offline' || status === 'initial' || status === 'offline_processing'
}

// 检查是否可以删除（下架中的不允许删除）
const canDelete = (status) => {
  return status === 'offline' || status === 'initial'
}

// 获取删除按钮的提示信息
const getDeleteTooltip = (status) => {
  switch (status) {
    case 'online': return '已上架的Token/模板不能删除，请先下架'
    case 'offline_processing': return '下架中的Token/模板不能删除，请等待下架完成'
    default: return ''
  }
}

// 获取编辑按钮的提示信息
const getEditTooltip = (status) => {
  switch (status) {
    case 'online': return '已上架的Token/模板不能编辑，请先下架'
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

const handleRestoreInterfaces = () => {
  if (deletedInterfaces.value.length === 0) {
    ElMessage.info('没有可恢复的Token')
    return
  }

  // 清空之前的选择
  restoreInterfaceSelection.value = []
  showRestoreInterfaceDialog.value = true
}

const handleRestoreTemplates = () => {
  if (deletedTemplates.value.length === 0) {
    ElMessage.info('没有可恢复的模板')
    return
  }

  // 清空之前的选择
  restoreTemplateSelection.value = []
  showRestoreTemplateDialog.value = true
}

const handleConfirmRestoreInterfaces = () => {
  if (restoreInterfaceSelection.value.length === 0) return

  ElMessageBox.confirm(
    `确定要恢复选中 ${restoreInterfaceSelection.value.length} 个Token吗？恢复后状态将变为初始状态。`,
    '恢复Token',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    // 恢复选中接口
    restoreInterfaceSelection.value.forEach(selectedInterface => {
      const index = deletedInterfaces.value.findIndex(item => item.interfaceId === selectedInterface.interfaceId)
      if (index > -1) {
        const restoredInterface = {
          ...selectedInterface,
          status: 'initial', // 恢复为初始状态
          offlineStartTime: null,
          deletedTime: undefined // 移除删除时间
        }
        interfaces.value.push(restoredInterface)
        deletedInterfaces.value.splice(index, 1)
      }
    })
    
    // 更新分页数据
    if (filteredInterfaces.value === interfaces.value) {
      handleInterfaceCurrentChange()
    } else {
      // 如果当前有搜索过滤，需要重新搜索
      handleInterfaceSearch()
    }
    
    ElMessage.success(`成功恢复 ${restoreInterfaceSelection.value.length} 个Token`)
    showRestoreInterfaceDialog.value = false
  })
}

const handleConfirmRestoreTemplates = () => {
  if (restoreTemplateSelection.value.length === 0) return

  ElMessageBox.confirm(
    `确定要恢复选中 ${restoreTemplateSelection.value.length} 个模板吗？恢复后状态将变为初始状态。`,
    '恢复模板',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    // 恢复选中模板
    restoreTemplateSelection.value.forEach(selectedTemplate => {
      const index = deletedTemplates.value.findIndex(item => item.templateId === selectedTemplate.templateId)
      if (index > -1) {
        const restoredTemplate = {
          ...selectedTemplate,
          status: 'initial', // 恢复为初始状态
          offlineStartTime: null,
          deletedTime: undefined // 移除删除时间
        }
        templates.value.push(restoredTemplate)
        deletedTemplates.value.splice(index, 1)
      }
    })
    
    // 更新分页数据
    if (filteredTemplates.value === templates.value) {
      handleTemplateCurrentChange()
    } else {
      // 如果当前有搜索过滤，需要重新搜索
      handleTemplateSearch()
    }
    
    ElMessage.success(`成功恢复 ${restoreTemplateSelection.value.length} 个模板`)
    showRestoreTemplateDialog.value = false
  })
}

// 接口搜索功能
const handleInterfaceSearch = () => {
  console.log('接口搜索条件:', interfaceSearchForm)
  
  // 根据搜索条件过滤数据
  filteredInterfaces.value = interfaces.value.filter(item => {
    const matchId = !interfaceSearchForm.interfaceId || item.interfaceId.toLowerCase().includes(interfaceSearchForm.interfaceId.toLowerCase())
    const matchType = !interfaceSearchForm.interfaceType || item.interfaceType === interfaceSearchForm.interfaceType
    const matchCluster = !interfaceSearchForm.clusterName || item.clusterName === interfaceSearchForm.clusterName
    const matchStatus = !interfaceSearchForm.status || item.status === interfaceSearchForm.status
    
    return matchId && matchType && matchCluster && matchStatus
  })
  
  // 重置到第一页
  interfaceCurrentPage.value = 1
  handleInterfaceCurrentChange()
  
  ElMessage.success(`搜索完成，共找到 ${filteredInterfaces.value.length} 条记录`)
}

const resetInterfaceSearch = () => {
  interfaceSearchForm.interfaceId = ''
  interfaceSearchForm.interfaceType = ''
  interfaceSearchForm.clusterName = ''
  interfaceSearchForm.status = ''
  
  // 重置过滤数据
  filteredInterfaces.value = interfaces.value
  interfaceCurrentPage.value = 1
  handleInterfaceCurrentChange()
  
  ElMessage.info('Token搜索条件已重置')
}

// 模板搜索功能
const handleTemplateSearch = () => {
  console.log('模板搜索条件:', templateSearchForm)
  
  // 根据搜索条件过滤数据
  filteredTemplates.value = templates.value.filter(template => {
    const matchId = !templateSearchForm.templateId || template.templateId.toLowerCase().includes(templateSearchForm.templateId.toLowerCase())
    const matchName = !templateSearchForm.templateName || template.templateName.toLowerCase().includes(templateSearchForm.templateName.toLowerCase())
    const matchType = !templateSearchForm.templateType || template.templateType === templateSearchForm.templateType
    const matchStatus = !templateSearchForm.status || template.status === templateSearchForm.status
    
    return matchId && matchName && matchType && matchStatus
  })
  
  // 重置到第一页
  templateCurrentPage.value = 1
  handleTemplateCurrentChange()
  
  ElMessage.success(`搜索完成，共找到 ${filteredTemplates.value.length} 条记录`)
}

const resetTemplateSearch = () => {
  templateSearchForm.templateId = ''
  templateSearchForm.templateName = ''
  templateSearchForm.templateType = ''
  templateSearchForm.status = ''
  
  // 重置过滤数据
  filteredTemplates.value = templates.value
  templateCurrentPage.value = 1
  handleTemplateCurrentChange()
  
  ElMessage.info('模板搜索条件已重置')
}

// 接口分页处理
const handleInterfaceSizeChange = () => {
  interfaceCurrentPage.value = 1
  handleInterfaceCurrentChange()
}

const handleInterfaceCurrentChange = () => {
  const start = (interfaceCurrentPage.value - 1) * interfacePageSize.value
  const end = start + interfacePageSize.value
  paginatedInterfaces.value = filteredInterfaces.value.slice(start, end)
}

// 模板分页处理
const handleTemplateSizeChange = () => {
  templateCurrentPage.value = 1
  handleTemplateCurrentChange()
}

const handleTemplateCurrentChange = () => {
  const start = (templateCurrentPage.value - 1) * templatePageSize.value
  const end = start + templatePageSize.value
  paginatedTemplates.value = filteredTemplates.value.slice(start, end)
}

// 初始化分页数据
const initPagination = () => {
  filteredInterfaces.value = interfaces.value
  filteredTemplates.value = templates.value
  handleInterfaceCurrentChange()
  handleTemplateCurrentChange()
}

onMounted(() => {
  loadAppInfo()
  loadInterfaces()
  loadTemplates()
  initPagination()
})
</script>

<style scoped>
.application-detail {
  padding: 20px;
}

.app-info-card {
  margin-bottom: 20px;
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

.tab-card {
  margin-bottom: 20px;
}

.tab-content {
  padding: 20px 0;
}

.tab-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.tab-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.tab-actions {
  display: flex;
  align-items: center;
  gap: 10px;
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

.tab-content .search-bar {
  margin-bottom: 15px;
  padding: 12px 15px;
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-top: 2px solid #409eff;
  border-radius: 6px;
}

.tab-content .search-bar .el-select {
  min-width: 120px;
}

.tab-content .search-bar .el-input {
  min-width: 150px;
}

.tab-content .search-form {
  margin-bottom: 0;
}

.tab-content .search-form .el-form-item {
  margin-bottom: 0;
  margin-right: 15px;
}

.tab-content .search-buttons {
  margin-left: auto !important;
  margin-right: 0 !important;
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}
</style> 