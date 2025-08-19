#!/bin/bash

# IPABTEXT PDF平台开发启动脚本
# 启动Vite开发服务器并配置日志输出

# 确保logs目录存在
mkdir -p logs

# 清理旧的日志文件
> logs/dev.log

echo "=== IPABTEXT PDF平台开发服务器启动 ===" | tee -a logs/dev.log
echo "时间: $(date)" | tee -a logs/dev.log
echo "目录: $(pwd)" | tee -a logs/dev.log
echo "=================================" | tee -a logs/dev.log

# 启动Vite开发服务器，同时输出到控制台和日志文件
npm run dev 2>&1 | tee -a logs/dev.log