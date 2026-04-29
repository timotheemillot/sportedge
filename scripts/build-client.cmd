@echo off
set "NODE_BIN=%npm_node_execpath%"
if "%NODE_BIN%"=="" set "NODE_BIN=node"
cd /d "%~dp0..\client"
"%NODE_BIN%" ..\node_modules\vite\bin\vite.js build
