// 高德地图首页底部卡片净化：
// 1. 移除 FrequentLocation（回家 / 去单位 / 添加常去地点）、LoginCard 及推广卡片；
// 2. 保留「继续导航」(ContinueNavigationCard) 与车辆位置 (FindCarVirtualCard)；
// 3. 保留一张官方自带签名的零内容占位卡（优先 ProductCategoryGuideCard，cardData 置空，避免 cardList 为空触发本地缓存的「回家 / 去单位」兜底）。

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

      const kept = list.filter((item) => {
        if (!item || typeof item !== "object") return false;
        const k = item.dataKey || item.dataType;
        return k === "ContinueNavigationCard";
      });

      if (kept.length === 0) {
        // 优先挑自带官方 lowcode 签名的空条件卡 ProductCategoryGuideCard
        let placeholder = list.find(
          (item) =>
            item &&
            typeof item === "object" &&
            (item.dataKey === "ProductCategoryGuideCard" ||
              item.dataType === "GraphicText2RowTagCardTemp")
        );

        if (placeholder) {
          placeholder.cardData = { trackLog: {} };
          placeholder.localCache = false;
          placeholder.isShowBubble = false;
          placeholder.weight = 999;
          placeholder.score = 99999;
          kept.push(placeholder);
        } else {
          // 兜底：保留服务端下发的空壳隐藏卡（ShareTripTaxiCard / MultiUserShareCard）
          placeholder = list.find(
            (item) =>
              item &&
              typeof item === "object" &&
              (item.dataKey === "ShareTripTaxiCard" ||
                item.dataKey === "MultiUserShareCard" ||
                item.dataKey === "HitchQSCardMainOrderManager")
          );
          if (placeholder) {
            placeholder.cardData = { data: "" };
            placeholder.localCache = false;
            placeholder.isShowBubble = false;
            kept.push(placeholder);
          }
        }
      }

      obj.data.cardList = kept;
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
