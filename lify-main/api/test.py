import requests

def check_license(api_url: str) -> bool:
    """
    调用授权接口进行校验。
    成功返回 True，失败返回 False。
    """
    try:
        resp = requests.get(api_url, timeout=5)
        resp.raise_for_status()                   # HTTP 层异常
        data = resp.json()                        # 解析 JSON

        # 判断 success 字段
        return data.get("success", False) is True

    except Exception:
        return False
