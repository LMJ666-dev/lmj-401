@echo off
chcp 65001 >nul
title 梁铭巨-24002120401 掌上英雄联盟1比1复刻三级项目
cd /d "%~dp0backend"
call npm run dev
pause
