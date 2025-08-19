import { createRouter, createWebHashHistory } from 'vue-router'
import Layout from '../layout/Layout.vue'

const routes = [
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('../views/Dashboard.vue'),
        meta: { title: '仪表盘', icon: 'DataBoard' }
      },
      {
        path: 'applications',
        name: 'Applications',
        component: () => import('../views/Applications.vue'),
        meta: { title: '应用管理', icon: 'Grid' }
      },
      {
        path: 'applications/:appId',
        name: 'ApplicationDetail',
        component: () => import('../views/ApplicationDetail.vue'),
        meta: { title: '应用详情', icon: 'Grid', hidden: true }
      },
      {
        path: 'clusters',
        name: 'Clusters',
        component: () => import('../views/Clusters.vue'),
        meta: { title: '引擎集群管理', icon: 'Server' }
      },
      {
        path: 'reports',
        name: 'Reports',
        component: () => import('../views/Reports.vue'),
        meta: { title: '转换报表', icon: 'TrendCharts' }
      },
      {
        path: 'logs',
        name: 'Logs',
        component: () => import('../views/Logs.vue'),
        meta: { title: '操作日志', icon: 'List' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router 