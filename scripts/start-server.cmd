@echo off
set "NODE_BIN=%npm_node_execpath%"
if "%NODE_BIN%"=="" set "NODE_BIN=node"
"%NODE_BIN%" server\src\index.js
