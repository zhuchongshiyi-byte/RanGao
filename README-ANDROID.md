# 简影 Android APK · 构建说明

这是一个 **Android 安装包工程**：把现有的简影网页装进原生 Android WebView，生成一个可以下载、安装、桌面启动的 APK。

- 不是 PWA 快捷方式；
- 不需要 Google Play；
- 不需要 Android 开发者账号；
- 安装包用 GitHub Actions 自动构建，不需要在电脑上装 Android Studio。

> 当前仓库是“源码 + 自动构建配置”，APK 由 GitHub 的免费构建机器生成。  
> 这台开发机没有 Android SDK，所以不能在这里直接产出 APK 文件。

---

## 一、最省事的上线流程

### 1. 建一个 GitHub 仓库

- 注册/登录 GitHub；
- New repository；
- 名字随便，例如 `jianying`；
- 选择 **Public**（公开仓库的 Actions 免费）；
- 创建。

### 2. 上传整个项目

把项目根目录里的这些内容全部上传到仓库根目录：

```text
index.html
manifest.webmanifest
sw.js
css/
js/
assets/
android/
.github/
.gitignore
```

注意：

- **不要只上传 `android/` 文件夹**；
- `index.html` 必须在仓库最外层；
- `.github/workflows/android-apk.yml` 必须在仓库里，Actions 才会出现。

用 GitHub 网页的 “Add file → Upload files” 也可以，直接把文件夹拖进去。

### 3. 让 GitHub 构建 APK

1. 打开仓库的 **Actions** 标签；
2. 左侧选 **Build Android APK**；
3. 点 **Run workflow**；
4. 等 3–6 分钟；
5. 进入这次运行，底部 **Artifacts** 下载 `jianying-apk`；
6. 解压后得到 `jianying.apk`。

### 4. 发布给其他人下载

在仓库右侧 **Releases → Draft a new release**：

- Tag 填 `v0.1.0`；
- 标题填 `简影 0.1.0`；
- 把 `jianying.apk` 拖到附件里；
- Publish release。

发布后，固定下载地址是：

```text
https://github.com/你的用户名/你的仓库名/releases/latest/download/jianying.apk
```

把这个链接或二维码发给安卓用户即可。

> 如果希望打 tag 时自动发布 Release，可以在本地执行：
>
> ```bash
> git tag v0.1.0
> git push origin v0.1.0
> ```
>
> `android-apk.yml` 会自动构建并把 APK 挂到 Release。

---

## 二、安卓用户怎么安装

1. 手机浏览器打开 APK 链接；
2. 下载 `jianying.apk`；
3. 点击安装；
4. 系统提示“未知来源应用”，选择允许；
5. 安装完成后打开“简影”；
6. 第一次拍摄时允许相机权限。

安装后的行为：

- 桌面有“简影”图标；
- 全屏运行，没有浏览器地址栏；
- 可以拍照、保存、查看相册；
- 保存照片时会同时写入系统相册的 `Pictures/JianYing` 目录；
- 分享按钮会调起 Android 分享面板。

---

## 三、这个 APK 是怎么工作的

```text
Android Activity
  └─ WebView
       └─ https://appassets.androidplatform.net/index.html
            └─ 从 APK 的 assets/www 读取网页
```

- 网页资源全部打包在 APK 内，不需要联网加载页面；
- 使用一个虚拟的 `https://` 源，保证 `getUserMedia` 相机 API 可用；
- `MainActivity` 拦截这个域名的请求，从 `assets/www` 返回文件；
- 相机权限通过 `WebChromeClient.onPermissionRequest` 授权；
- 保存/分享通过 JavaScript Bridge 调用原生 MediaStore 和分享面板。

### 目录

```text
android/
├── settings.gradle
├── build.gradle
├── gradle.properties
└── app/
    ├── build.gradle
    ├── proguard-rules.pro
    └── src/main/
        ├── AndroidManifest.xml
        ├── java/com/jianying/app/MainActivity.java
        └── res/
            ├── values/
            └── mipmap-*/
```

网页资源在构建时由 Gradle 的 `syncWebAssets` 任务复制到：

```text
android/app/src/main/assets/www/
```

这个目录是生成物，已在 `.gitignore` 中排除。

---

## 四、修改应用信息

### 应用名

`android/app/src/main/res/values/strings.xml`

```xml
<string name="app_name">简影</string>
```

### 包名

`android/app/build.gradle`

```groovy
namespace 'com.jianying.app'
applicationId "com.jianying.app"
```

### 版本号

```groovy
versionCode 1
versionName "0.1.0"
```

每次发布新 APK，`versionCode` 要加 1，否则覆盖安装可能失败。

### 图标

替换 `android/app/src/main/res/mipmap-*/ic_launcher.png` 和 `ic_launcher_round.png`。

---

## 五、正式签名（可选）

当前 Actions 构建的是 **debug APK**：

- 可以直接安装；
- 不适合上架 Google Play；
- 用 debug 证书签名。

如果要做正式发布：

1. 用 Android Studio 或 `keytool` 生成 keystore：

```bash
keytool -genkeypair -v -keystore jianying-release.jks \
  -alias jianying -keyalg RSA -keysize 2048 -validity 10000
```

2. 在 GitHub 仓库 `Settings → Secrets and variables → Actions` 添加：

```text
KEYSTORE_BASE64
KEYSTORE_PASSWORD
KEY_ALIAS
KEY_PASSWORD
```

3. 在 `android/app/build.gradle` 中增加 `signingConfigs`，并在 `buildTypes.release` 中使用；
4. 把 workflow 的 `assembleDebug` 改成 `assembleRelease`。

如果只是发给朋友/内测，debug APK 完全够用，不需要这一步。

---

## 六、本地构建（可选）

需要：

- Android Studio（推荐），或
- JDK 17 + Android SDK 34 + Gradle 8.7

用 Android Studio：

1. 打开 `android/` 目录；
2. 等 Gradle Sync；
3. `Build → Build Bundle(s) / APK(s) → Build APK(s)`；
4. APK 在 `android/app/build/outputs/apk/debug/`。

用命令行：

```bash
cd android
gradle :app:assembleDebug
```

> 第一次构建会下载 Gradle 和 Android SDK 组件，需要网络。

---

## 七、已知限制

- 这是 **WebView 套壳 App**，不是完全原生相机 App；
- 相机使用 WebView 的 `getUserMedia`，ISO/快门仍是模拟展示，不能直接控制硬件；
- 最低支持 **Android 10（API 29）**；
- 不支持 iPhone；
- 照片同时存在 WebView 本地存储和系统相册；清除 App 数据会清掉本地相册，但已写入系统相册的照片还在；
- 当前分享是“先写入系统相册再分享”，会在相册里留一张图；
- 如果某台安卓设备的 System WebView 太旧，相机可能退回演示模式，更新“Android System WebView”即可；
- GitHub 在国内访问可能不稳定，正式分发建议把 APK 放到国内对象存储/网盘，GitHub 只做版本管理。

---

## 八、常见问题

### Actions 里没有 “Build Android APK”

确认 `.github/workflows/android-apk.yml` 在仓库根目录下，且仓库默认分支是 `main` 或 `master`。

### 构建失败：SDK license not accepted

在 workflow 里加：

```yaml
- run: yes | sdkmanager --licenses
```

### 安装时提示“应用未安装”

- 卸载旧版本再装；
- 确认 `versionCode` 已增加；
- 确认手机 Android 版本 ≥ 10。

### 打开后白屏

- 看 Actions 构建日志里 `syncWebAssets` 是否执行；
- 确认仓库根目录有 `index.html`、`css/`、`js/`、`assets/`；
- 用 Chrome 的 `chrome://inspect` 连接手机调试 WebView。

### 相机一直是演示模式

- 检查系统设置里“简影”的相机权限；
- 更新 Android System WebView；
- 部分定制系统会限制 WebView 调用相机，需要在权限管理里单独允许。

---

## 九、费用

| 项目 | 费用 |
| --- | --- |
| GitHub 公开仓库 | 0 元 |
| GitHub Actions 构建 APK | 0 元（公开仓库） |
| Android 安装（侧载） | 0 元 |
| Google Play 上架 | $25 一次性（可选） |
| Apple 开发者账号 | 不需要（本方案不支持 iPhone） |

---

简影 Android 0.1.0 · 让摄影更简单
