# -*- coding: utf-8 -*-
"""
自动拉取网站统计数据（GA4 + Google Search Console）→ data/analytics/*.json
后台「数据看板」读取这些 JSON 展示。

前置一次性配置（全部免费）：
  1. GA4 报表: https://analytics.google.com 创建媒体资源 → 得到 衡量 ID (G-XXXXXXXXXX)
     管理员 → 数据流 → 得到衡量 ID；再在 管理 → 属性 → 属性设置 记下 属性 ID（纯数字）。
  2. GSC: https://search.google.com/search-console 添加资源 → 验证域名所有权
     （可在后台「数据接入设置」填 googleSiteVerification 用 meta 标签验证）。
     记下资源地址（如 sc-domain:example.com 或 https://www.example.com/）。
  3. Google Cloud (https://console.cloud.google.com)：
     - 新建项目 → 启用 "Google Analytics Data API" 和 "Search Console API"
     - IAM → 服务账号 → 创建服务账号 → 密钥 → 新建 JSON 密钥 → 下载
     - 把 JSON 放到 credentials/service-account.json
  4. 授权服务账号：
     - GA4: 管理 → 属性访问管理 → 添加服务账号邮箱（Viewer 角色）
     - GSC: 设置 → 用户和权限 → 添加服务账号邮箱（完全/受限均可读数据）
  5. 后台 → 「数据接入设置」填入 gaPropertyId / gscPropertyUrl（脚本从这里读取）。

运行：
  python scripts/fetch_analytics.py          # 拉取最近 30 天
  python scripts/fetch_analytics.py --days 7 # 自定义天数
定时自动化（每天 9:00）：
  schtasks /Create /SC DAILY /ST 09:00 /TN "FetchSiteAnalytics" ^
    /TR "cmd /c cd /d <项目根目录> && python scripts/fetch_analytics.py"
"""
import json
import os
import sys
import datetime as dt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "data", "analytics")
SETTINGS = os.path.join(ROOT, "data", "analytics_settings.json")


def load_settings():
    try:
        with open(SETTINGS, encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:
        print("读取 data/analytics_settings.json 失败:", e)
        return {}


def save(name, payload):
    os.makedirs(OUT_DIR, exist_ok=True)
    path = os.path.join(OUT_DIR, name)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print("  已写出", os.path.relpath(path, ROOT))


def dstr(d):
    return d.strftime("%Y-%m-%d")


def fetch_ga4(property_id, days, key_path):
    """GA4 Data API：总览 + 流量来源 + 热门页面"""
    from google.analytics.data_v1beta import BetaAnalyticsDataClient
    from google.analytics.data_v1beta.types import (
        RunReportRequest, DateRange, Dimension, Metric,
    )
    client = BetaAnalyticsDataClient.from_service_account_file(key_path)
    prop = f"properties/{property_id}"
    start, end = dstr(dt.date.today() - dt.timedelta(days=days - 1)), dstr(dt.date.today())

    def run(dims, mets):
        resp = client.run_report(RunReportRequest(
            property=prop,
            dimensions=[Dimension(name=d) for d in dims],
            metrics=[Metric(name=m) for m in mets],
            date_ranges=[DateRange(start_date=start, end_date=end)],
            limit=100,
        ))
        rows = []
        for r in resp.rows:
            rows.append({
                "dims": [c.value for c in r.dimension_values],
                "metrics": [float(c.value) if "." in c.value else int(c.value) for c in r.metric_values],
            })
        return rows

    ov = run([], ["totalUsers", "screenPageViews", "sessions", "bounceRate", "averageSessionDuration"])
    kpi = dict(zip(["users", "pageViews", "sessions", "bounceRate", "avgSessionDuration"],
                   [ov[0]["metrics"][i] if ov else 0 for i in range(5)])) if ov else {}

    daily = run(["date"], ["screenPageViews", "sessions"])
    sources = run(["sessionSource"], ["sessions", "screenPageViews"])
    pages = run(["pagePath"], ["screenPageViews", "engagementRate"])

    return {
        "range": {"start": start, "end": end, "days": days},
        "kpi": kpi,
        "daily": [{"date": r["dims"][0], "pageViews": r["metrics"][0], "sessions": r["metrics"][1]} for r in daily],
        "sources": [{"source": r["dims"][0], "sessions": r["metrics"][0], "pageViews": r["metrics"][1]} for r in sources],
        "pages": [{"path": r["dims"][0], "pageViews": r["metrics"][0], "engagementRate": r["metrics"][1]} for r in pages],
    }


def fetch_gsc(site_url, days, key_path):
    """Search Console API：关键词 + 页面（点击/展示/CTR/排名）"""
    from googleapiclient.discovery import build
    creds = _creds(key_path, ["https://www.googleapis.com/auth/webmasters.readonly"])
    service = build("searchconsole", "v1", credentials=creds, cache_discovery=False)
    start, end = dstr(dt.date.today() - dt.timedelta(days=days - 1)), dstr(dt.date.today())
    body = {"startDate": start, "endDate": end, "rowLimit": 100}

    def query(dims):
        b = dict(body, dimensions=dims)
        res = service.searchanalytics().query(siteUrl=site_url, body=b).execute()
        rows = []
        for r in res.get("rows", []):
            rows.append({
                "keys": r.get("keys", []),
                "clicks": r.get("clicks", 0),
                "impressions": r.get("impressions", 0),
                "ctr": round(r.get("ctr", 0) * 100, 2),
                "position": round(r.get("position", 0), 1),
            })
        return rows

    kw = query(["query"])
    pg = query(["page"])
    return {
        "range": {"start": start, "end": end, "days": days},
        "keywords": kw,
        "pages": pg,
        "pageCount": len(pg),
    }


def _creds(key_path, scopes):
    from google.oauth2 import service_account
    return service_account.Credentials.from_service_account_file(key_path, scopes=scopes)


def main():
    days = 30
    if "--days" in sys.argv:
        try:
            days = int(sys.argv[sys.argv.index("--days") + 1])
        except Exception:
            pass

    s = load_settings()
    ga_id = str(s.get("gaPropertyId") or "").strip()
    gsc_url = str(s.get("gscPropertyUrl") or "").strip()
    key_rel = str(s.get("serviceAccountKey") or "credentials/service-account.json").strip()
    key_path = os.path.join(ROOT, key_rel)

    ok = True
    if not os.path.isfile(key_path):
        print("!! 未找到服务账号密钥:", os.path.relpath(key_path, ROOT))
        print("   按 scripts/fetch_analytics.py 顶部说明一次性配置后重试。")
        ok = False
    else:
        fetched_at = dt.datetime.now().isoformat(timespec="seconds")
        if ga_id:
            try:
                ga = fetch_ga4(ga_id, days, key_path)
                ga["fetchedAt"] = fetched_at
                save("ga4.json", ga)
                print("  GA4 OK: PV=%s users=%s" % (ga["kpi"].get("pageViews"), ga["kpi"].get("users")))
            except Exception as e:
                ok = False
                print("  GA4 拉取失败:", e)
        else:
            print("  跳过 GA4：未在 data/analytics_settings.json 填 gaPropertyId")
            ok = False

        if gsc_url:
            try:
                gsc = fetch_gsc(gsc_url, days, key_path)
                gsc["fetchedAt"] = fetched_at
                save("gsc.json", gsc)
                print("  GSC OK: keywords=%d pages=%d" % (len(gsc["keywords"]), gsc["pageCount"]))
            except Exception as e:
                ok = False
                print("  GSC 拉取失败:", e)
        else:
            print("  跳过 GSC：未填 gscPropertyUrl")
            ok = False
        save("meta.json", {"fetchedAt": fetched_at, "days": days, "ok": ok})
    print("完成。" if ok else "存在未完成项（详见上方提示）。")


if __name__ == "__main__":
    main()
