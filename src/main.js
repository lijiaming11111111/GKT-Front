import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
import './styles/base.css'

// 创建 Vue 应用，注册路由，挂载到 index.html 的 #app 元素
createApp(App).use(router).mount('#app')
