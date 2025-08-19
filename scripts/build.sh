#!/bin/bash

# IPABTEXT PDF平台构建脚本
# 执行生产环境构建

# 确保logs目录存在
mkdir -p logs

echo "=== IPABTEXT PDF平台构建开始 ===" | tee -a logs/build.log
echo "时间: $(date)" | tee -a logs/build.log
echo "目录: $(pwd)" | tee -a logs/build.log
echo "=================================" | tee -a logs/build.log

# 执行构建
npm run build 2>&1 | tee -a logs/build.log

# 检查构建结果
if [ $? -eq 0 ]; then
    echo "✅ 构建成功!" | tee -a logs/build.log
else
    echo "❌ 构建失败!" | tee -a logs/build.log
    exit 1
fi