路由鉴权
/tools
/explore
/datasets
/datasets/
/plugins

## Docker


|  原服务   |  源镜像   |  新服务   |  新镜像   |
| --- | --- | --- | --- |
|  api   |  langgenius/dify-api:1.0.0   |  matrilx   |  matrilx   |
|  worker   | langgenius/dify-api:1.0.0    |  matrilx-server   |  matrilx-server   |
|  web   |  langgenius/dify-web:1.0.0   |  matrilx-web   |   matrilx-web  |
|  db   |  postgres:15-alpine  | matrilx-backend    |  matrilx-backend   |
|  redis   | redis:6-alpine   |  matrilx-cache   | matrilx-cache    |
|  sandbox   |  langgenius/dify-sandbox:0.2.10   |  matrilx-ground   |  matrilx-ground   |
|  plugin_daemon   |  langgenius/dify-plugin-daemon:0.0.6-local   |  matrilx-middleware   | matrilx-middleware    |
|  ssrf_proxy | ubuntu/squid:latest |  matrilx-proxy   |  matrilx-proxy   |
|  certbot   |  certbot/certbot   |  matrilx-interface   |  matrilx-interface   |
|  nginx   | nginx:latest    |  nginx   |  nginx   |
|  weaviate   | semitechnologies/weaviate:1.19.0    |  matrilx-feder   | matrilx-feder    |
|  qdrant   |  langgenius/qdrant:v1.7.3   |   matrilx-net  |  matrilx-net   |

### 构建镜像

```
docker build -t matrilx-web:latest .
docker build -t matrilx:latest .
```

### 重命名镜像

```
docker tag langgenius/dify-api:1.0.0 matrilx:latest
docker tag langgenius/dify-api:1.0.0 matrilx-server:latest
docker tag langgenius/dify-web:1.0.0 matrilx-web:latest
docker tag postgres:15-alpine matrilx-backend:latest
docker tag redis:6-alpine matrilx-cache:latest
docker tag langgenius/dify-sandbox:0.2.10 matrilx-ground:latest
docker tag langgenius/dify-plugin-daemon:0.0.6-local matrilx-middleware:latest
docker tag ubuntu/squid:latest matrilx-proxy:latest
docker tag certbot/certbot matrilx-interface:latest
docker tag nginx:latest nginx:latest
docker tag semitechnologies/weaviate:1.19.0 matrilx-feder:latest
docker tag langgenius/qdrant:v1.7.3 matrilx-net:latest
```

### 导出镜像

```
docker save -o matrilx.tar matrilx:latest
docker save -o matrilx-server.tar matrilx-server:latest
docker save -o matrilx-web.tar matrilx-web:latest
docker save -o matrilx-backend.tar matrilx-backend:latest
docker save -o matrilx-cache.tar matrilx-cache:latest
docker save -o matrilx-ground.tar matrilx-ground:latest
docker save -o matrilx-middleware.tar matrilx-middleware:latest
docker save -o matrilx-proxy.tar matrilx-proxy:latest
docker save -o matrilx-interface.tar matrilx-interface:latest
docker save -o nginx.tar nginx:latest
docker save -o matrilx-feder.tar matrilx-feder:latest
docker save -o matrilx-net.tar matrilx-net:latest
```

### 导入镜像

```
docker load -i matrilx.tar
docker load -i matrilx-server.tar
docker load -i matrilx-web.tar
docker load -i matrilx-backend.tar
docker load -i matrilx-cache.tar
docker load -i matrilx-ground.tar
docker load -i matrilx-middleware.tar
docker load -i matrilx-proxy.tar
docker load -i matrilx-interface.tar
docker load -i nginx.tar
docker load -i matrilx-feder.tar
docker load -i matrilx-net.tar
```

### token错误
```
docker exec -it docker-matrilx-1 flask reset-encrypt-key-pair
```

### 插件错误

https://github.com/langgenius/dify-plugin-daemon/issues/112

### 后端运行
```
poetry shell
flask run --host 0.0.0.0 --port=5001 --debug
```