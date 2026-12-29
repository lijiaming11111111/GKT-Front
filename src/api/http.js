// ============================================================
// api/http.js —— HTTP 请求基础层
// 创建"定制好"的 axios 实例，并挂上请求、响应拦截器。
// 各个业务接口文件（user.js、ai.js）都用这个实例发请求，
// 好处：接口地址变了、token 规则变了，只改这一个文件。
// ============================================================

// 从 axios 包里导入 axios（axios 是专门发送 HTTP 请求的库）
import axios from 'axios'

// axios.create()：创建一个"定制好"的 axios 实例
// baseURL 为 ''，表示请求发给当前页面所在的地址（开发时是 localhost:5173），
//           再由 vite.config.js 里的代理转发到后端 127.0.0.1:8080
// timeout: 10000 表示请求超过 10 秒算失败，避免页面一直卡着等
const http = axios.create({
  baseURL: '',
  timeout: 10000
})

// ---------- 请求拦截器 ----------
// "拦截器"就是请求发出前的关卡：每个请求都会先经过这个函数
// 这里的作用是：自动把 token 放进请求头，不用每次手动写
http.interceptors.request.use(function (config) {
  // 从 localStorage（浏览器本地存储）里取出登录时保存的 token，没有就是 null
  const token = localStorage.getItem('token')

  // 如果 token 存在，就按后端约定的名字，放进请求头 token 字段
  if (token) {
    config.headers.token = token
  }

  // 必须把 config 返回，axios 才能拿着它继续发请求
  return config
})

// ---------- 响应拦截器 ----------
// 每个响应回来（或出错）都会经过这里，用来统一处理错误信息
http.interceptors.response.use(
  // 第一个函数：请求成功（HTTP 2xx）时执行
  function (response) {
    // 注意：这个后端的业务错误也是 HTTP 200，错误码在响应体的 code 里
    // code 不是 200 就主动 reject，调用处的 catch 才能拿到错误信息
    const body = response.data
    if (body && typeof body === 'object' && 'code' in body && body.code !== 200) {
      return Promise.reject(new Error(body.msg || `请求失败（code ${body.code}）`))
    }
    return response
  },
  // 第二个函数：请求失败时执行（比如 401、404、500、超时）
  function (error) {
    // error.response 是后端返回的响应；如果压根没连上后端，它不存在
    // error.response.data 通常是我们后端返回的 JSON：{ code, msg, data }
    const backendMsg =
      error.response && error.response.data && error.response.data.msg

    // 如果后端给了中文原因，就替换掉 axios 默认的英文报错，如 "Request failed with status code 404"
    if (typeof backendMsg === 'string' && backendMsg) {
      error.message = `${backendMsg}（HTTP ${error.response.status}）`
    }

    // Promise.reject 表示这次请求最终是失败的，会跳到调用处的 catch
    return Promise.reject(error)
  }
)

// 导出这个实例，给各个业务接口文件使用
export default http
