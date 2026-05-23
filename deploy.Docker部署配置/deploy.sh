#!/bin/bash
set -e

echo "========================================="
echo "  科技政策伴读系统 - 一键部署脚本"
echo "========================================="

if ! command -v docker &> /dev/null; then
    echo ">>> 安装 Docker..."
    curl -fsSL https://get.docker.com | sh
    systemctl start docker
    systemctl enable docker
    echo "Docker 安装完成"
fi

if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo ">>> 安装 Docker Compose..."
    curl -SL https://github.com/docker/compose/releases/latest/download/docker-compose-linux-x86_64 -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
    echo "Docker Compose 安装完成"
fi

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

echo ">>> 同步代码到部署目录..."

mkdir -p /opt/policy-reader
rsync -av --exclude='node_modules' --exclude='.next' --exclude='__pycache__' --exclude='data' \
    "$PROJECT_DIR/backend/" /opt/policy-reader/backend/
rsync -av --exclude='node_modules' --exclude='.next' \
    "$PROJECT_DIR/frontend/" /opt/policy-reader/frontend/
rsync -av "$SCRIPT_DIR/" /opt/policy-reader/deploy/

cd /opt/policy-reader/deploy

echo ">>> 构建 Docker 镜像（首次可能需要几分钟）..."
docker compose build --no-cache

echo ">>> 启动服务..."
docker compose up -d

echo ">>> 等待服务启动..."
sleep 5

echo ""
echo "========================================="
echo "  部署完成！"
echo "========================================="
echo ""
SERVER_IP=$(curl -s ifconfig.me 2>/dev/null || hostname -I | awk '{print $1}')
echo "  访问地址: http://$SERVER_IP"
echo ""
echo "常用命令："
echo "  查看日志: cd /opt/policy-reader/deploy && docker compose logs -f"
echo "  重启服务: cd /opt/policy-reader/deploy && docker compose restart"
echo "  停止服务: cd /opt/policy-reader/deploy && docker compose down"
echo "========================================="
