@echo off
chcp 65001 >nul
title 光影训练营 - Android APK 一键构建
echo ============================================================
echo   光影训练营 - Android APK 一键构建脚本
echo ============================================================
echo.

REM ---------- 1. 环境检查 ----------
where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 未找到 Node.js，请先安装 Node.js 20+ ：https://nodejs.org
  pause & exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo [错误] 未找到 npm。
  pause & exit /b 1
)
echo [OK] Node.js / npm 已就绪

where java >nul 2>nul
if errorlevel 1 (
  echo [错误] 未找到 JDK。Android Gradle Plugin 需要 JDK 17。
  echo        请安装 JDK 17 并设置 JAVA_HOME，例如 C:\Program Files\Java\jdk-17
  pause & exit /b 1
)
java -version
echo [OK] JDK 已就绪

REM ---------- 2. 安装 Capacitor 依赖 ----------
echo.
echo [步骤 1/5] 安装 Capacitor 依赖（首次需联网，请耐心等待）...
call npm install
if errorlevel 1 (
  echo [错误] npm install 失败，请检查网络或改用国内镜像：
  echo        npm config set registry https://registry.npmmirror.com
  pause & exit /b 1
)

REM ---------- 3. 首次生成原生工程 ----------
if not exist "android" (
  echo.
  echo [步骤 2/5] 首次生成 Android 原生工程...
  call npx cap add android
  if errorlevel 1 ( echo [错误] cap add android 失败 & pause & exit /b 1 )
) else (
  echo.
  echo [步骤 2/5] Android 工程已存在，跳过生成
)

REM ---------- 4. 覆盖原生壳文件（摄像头权限） ----------
echo [步骤 3/5] 写入摄像头权限配置...
copy /Y "native-overwrite\MainActivity.java" "android\app\src\main\java\com\guangying\camp\MainActivity.java" >nul
copy /Y "native-overwrite\AndroidManifest.xml" "android\app\src\main\AndroidManifest.xml" >nul
echo [OK] 已写入 MainActivity.java 和 AndroidManifest.xml

REM ---------- 5. 同步网页资源 ----------
echo [步骤 4/5] 同步网页资源到原生工程...
call npx cap sync android
if errorlevel 1 ( echo [错误] cap sync 失败 & pause & exit /b 1 )

REM ---------- 6. 打包 APK ----------
echo [步骤 5/5] 编译 Release APK...
cd android
call gradlew.bat assembleRelease
if errorlevel 1 (
  echo [错误] 编译失败。若提示 SDK 路径问题，请在 android\local.properties 中写：
  echo        sdk.dir=C\:\\Users\\你的用户名\\AppData\\Local\\Android\\Sdk
  cd .. & pause & exit /b 1
)
cd ..

set APK=%CD%\android\app\build\outputs\apk\release\app-release-unsigned.apk
echo.
echo ============================================================
echo   编译完成！
echo   APK 位置：%APK%
echo.
echo   注意：这是未签名 APK，需先签名才能安装。
echo   最简单方式：用 Android Studio 打开 android 目录，
echo   Build ^> Generate Signed Bundle / APK 生成签名包。
echo ============================================================
pause
