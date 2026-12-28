const {defineConfig}=require('@playwright/test')
// BASE_URL 指向线上地址时，直接测试已部署的页面，不启动本地服务器。
const remote=process.env.BASE_URL
module.exports=defineConfig({
 testDir:'tests',
 fullyParallel:true,
 timeout:40000,
 use:{
  baseURL:remote||'http://localhost:8080/',
  viewport:{width:1000,height:760},
  launchOptions:{executablePath:process.env.CHROMIUM_PATH||undefined}
 },
 webServer:remote?undefined:{command:'python3 -m http.server 8080',url:'http://localhost:8080/',reuseExistingServer:true,stderr:'ignore'}
})
