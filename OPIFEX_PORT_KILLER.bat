@echo off
chcp 65001 >nul 2>&1
title OPİFEX PORT KILLER - Açık Port Görüntüleyici & Kapatıcı
node "%~dp0opifex_port_killer.js" %*
pause
