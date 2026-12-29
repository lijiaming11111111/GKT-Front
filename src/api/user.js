// ============================================================
// api/user.js —— 用户相关接口
// 登录、注册、退出登录。页面不直接写 axios，而是调用这里导出的函数。
// 底层的 axios 实例和拦截器在 ./http.js 里。
// ============================================================

import http from './http.js'

/**
 * 登录
 * 接口：POST /users/login
 * @param {string} name     账号（后端字段名就是 name）
 * @param {string} password 密码（后端要求 8~32 位）
 * @returns {Promise<string>} 登录成功后拿到的 token
 */
export async function login(name, password) {
  // http.post(地址, 请求体)
  // 第二个参数 { name, password } 是 JS 简写，等价于 { name: name, password: password }
  // 后端要求请求体是 JSON，axios 会自动把对象转成 JSON 并设置好 Content-Type
  const response = await http.post('/users/login', { name, password })

  // 后端返回：{ code: 200, msg: "登录成功", data: "<token 字符串>" }
  // 同时兼容 data 是 { token } 对象的情况
  const body = response.data
  const token = typeof body.data === 'string' ? body.data : body.data && body.data.token

  // 找不到 token 说明登录没成功，主动抛出一个错误
  if (!token) {
    // throw 会立刻中断当前函数，把错误交给调用处的 catch
    throw new Error(body.msg || '登录失败：没有拿到 token')
  }

  // 把 token 存进浏览器本地存储（名字叫 'token'）
  // 刷新页面后它还在，请求拦截器就能继续自动带上
  localStorage.setItem('token', token)

  // 同时把账号名也存起来，主页面右上角显示用户名用
  localStorage.setItem('username', name)

  // 把 token 返回给调用者
  return token
}

/**
 * 注册（创建）用户
 * 接口：POST /users（经 Vite 代理转发到 http://127.0.0.1:8080/users）
 * 注意：/users/logout 是退出登录接口，创建用户用的是 /users
 * @param {string} name     账号
 * @param {string} password 密码（后端要求 8~32 位）
 * @returns {Promise<{ code: number, msg: string, data: any }>} 后端的完整返回结果
 */
export async function createUser(name, password) {
  // 后端要求请求体是 { name, password } 的 JSON
  const response = await http.post('/users', { name, password })

  // 把后端返回的 JSON 交给调用者
  return response.data
}

/**
 * 退出登录
 * 接口：POST /users/logout（经 Vite 代理转发到 http://127.0.0.1:8080/users/logout）
 * 请求拦截器会自动把 token 放进请求头发给后端
 */
export async function logout() {
  try {
    await http.post('/users/logout')
  } catch (error) {
    // 退出接口失败（比如 token 已过期）也不影响本地退出，打印出来方便排查
    console.error(error)
  } finally {
    // 不管后端成功与否，都清掉本地保存的登录信息：
    // 请求拦截器不会再带 token，router 的守卫也会把页面挡回登录页
    localStorage.removeItem('token')
    localStorage.removeItem('username')
  }
}
