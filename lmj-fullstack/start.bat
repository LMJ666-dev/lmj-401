@echo off
chcp 65001 >nul
title 梁铭巨 - 掌上英雄联盟全栈三级项目
cd /d "%~dp0backend"
call npm run dev
pause
