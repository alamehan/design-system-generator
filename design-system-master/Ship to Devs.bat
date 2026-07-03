@echo off
title E-Systems Design System - Ship to Devs
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo   Node.js was not found on your PC.
  echo   Install it once from https://nodejs.org  then double-click this file again.
  echo.
  pause
  exit /b 1
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0src\scripts\ship-ui.ps1"
if errorlevel 1 (
  echo.
  echo   [Window UI unavailable - running in simple mode instead]
  echo.
  node "%~dp0src\scripts\release.js"
  echo.
  pause
)
