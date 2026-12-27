// 高德地图首页底部卡片净化：移除「回家 / 去单位 / 添加常去地点」(FrequentLocation) 与登录/推广卡片
// 仅保留「继续导航」(ContinueNavigationCard) 与车辆位置 (FindCarVirtualCard)

(function main() {
  try {
    const body = typeof $response !== "undefined" ? $response.body : null;
    if (!body || typeof body !== "string") return $done({});

    const obj = JSON.parse(body);
    if (!obj || typeof obj !== "object" || !obj.data || typeof obj.data !== "object") {
      return $done({});
    }

    if (obj.data.cardList) {
      const list = Array.isArray(obj.data.cardList)
        ? obj.data.cardList
        : Object.values(obj.data.cardList);
      obj.data.cardList = list.filter((item) => {
        if (!item || typeof item !== "object") return false;
        const k = item.dataKey || item.dataType;
        return k === "ContinueNavigationCard";
      });
    }

    if (Array.isArray(obj.data.mapBizList) && obj.data.mapBizList.length > 0) {
      obj.data.mapBizList = obj.data.mapBizList.filter((item) => {
        if (!item || typeof item !== "object") return false;
        const k = item.dataKey || item.dataType;
        return k === "FindCarVirtualCard";
      });
    }

    if (obj.data.pull3 && Array.isArray(obj.data.pull3.msgs)) {
      obj.data.pull3.msgs = [];
    }
    if (Array.isArray(obj.data.msgs)) {
      obj.data.msgs = [];
    }
    if (Array.isArray(obj.data.tips)) {
      obj.data.tips = [];
    }

    $done({ body: JSON.stringify(obj) });
  } catch (err) {
    console.log("[amap_hide_frequent] error: " + err);
    $done({});
  }
})();
