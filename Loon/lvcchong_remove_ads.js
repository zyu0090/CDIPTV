// 驴充充支付宝小程序开屏、灯火与自家广告净化（参考 xingjiu29/Cainiao 思路）
// 驴充充支付宝小程序 AppID: 2018100261563741

const CDP_EMPTY_PB = "\x08\x01\x12\x041000\x1a\x06\u6210\u529F\x20\x00\x28\x00\x30\x00";
const XLIGHT_EMPTY_JSON =
  '{"adList":[],"pagingParam":{"hasNext":false},"retCode":"106","retMsg":"adslot disable"}';
const LVCC_AD_EMPTY_JSON = '{"code":200,"data":[],"success":true,"message":"成功"}';
const LVCC_OK_EMPTY_JSON = '{"code":200,"data":null,"success":true,"message":"成功"}';

function getHeader(headers, name) {
  if (!headers || typeof headers !== "object") return "";
  const target = name.toLowerCase();
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() === target) return String(headers[key] || "");
  }
  return "";
}

function bodyContains(body, needle) {
  if (!body) return false;
  if (typeof body === "string") return body.includes(needle);
  if (body instanceof Uint8Array || ArrayBuffer.isView(body)) {
    const bytes = new Uint8Array(body.buffer, body.byteOffset, body.byteLength);
    const len = needle.length;
    if (bytes.length < len) return false;
    const codes = new Array(len);
    for (let i = 0; i < len; i++) codes[i] = needle.charCodeAt(i);
    outer: for (let i = 0; i <= bytes.length - len; i++) {
      if (bytes[i] !== codes[0]) continue;
      for (let j = 1; j < len; j++) {
        if (bytes[i + j] !== codes[j]) continue outer;
      }
      return true;
    }
  }
  return false;
}

function respond(status, contentType, body, extraHeaders) {
  $done({
    response: {
      status,
      headers: Object.assign(
        { "Content-Type": contentType, "Cache-Control": "no-store" },
        extraHeaders || {}
      ),
      body,
    },
  });
}

(function main() {
  try {
    const url = typeof $request !== "undefined" && $request.url ? String($request.url) : "";
    if (!url) return $done({});

    // 0. 驴充充自家广告接口（返回标准成功空数组，避免裸 {} 触发错误兜底）
    if (/^https?:\/\/appapi\.lvcchong\.com\/appBaseApi\/getByAdvertisementManage/i.test(url)) {
      return respond(200, "application/json; charset=utf-8", LVCC_AD_EMPTY_JSON);
    }
    if (
      /^https?:\/\/appapi\.lvcchong\.com\/appBaseApi\/insertAdvertisementDisplayLimit/i.test(url)
    ) {
      return respond(200, "application/json; charset=utf-8", LVCC_OK_EMPTY_JSON);
    }

    const headers = typeof $request !== "undefined" ? $request.headers : null;
    const opType = getHeader(headers, "operation-type").toLowerCase();
    if (!opType) return $done({});

    // 1. 支付宝灯火广告插件（小程序开屏 / 千问等原生灯火推广）
    if (opType === "com.alipay.adexchange.ad.facade.xlightplugin") {
      if (getHeader(headers, "content-type").toLowerCase().includes("rpc-ext")) {
        return respond(200, "text/plain; charset=utf-8", "", { "Result-Status": "1002" });
      }
      return respond(200, "text/plain;charset=UTF-8", XLIGHT_EMPTY_JSON, {
        "Result-Status": "1000",
      });
    }

    if (opType === "com.alipay.adexchange.ad.facade.xlightdirectplugin") {
      return respond(200, "text/plain; charset=utf-8", "", { "Result-Status": "1002" });
    }

    // 2. 驴充充小程序广告/红包弹窗预查询（省去约 770~1165 ms 上游等待）
    if (opType === "alipay.indflow.ad.inflow.preconsult") {
      const nbAppId = getHeader(headers, "nbappid");
      if (nbAppId === "2018100261563741") {
        return respond(200, "text/plain; charset=utf-8", "", { "Result-Status": "1002" });
      }
    }

    // 3. 支付宝小程序开屏展位查询（通用 MINI_APP_OPENSCREEN + 驴充充 AppID 展位）
    if (opType === "alipay.cdp.space.querybyspacecode4pb") {
      const body = typeof $request !== "undefined" ? $request.body : null;
      const spaceCode = getHeader(headers, "spacecode");
      if (
        spaceCode === "MINI_APP_OPENSCREEN" ||
        bodyContains(body, "MINI_APP_OPENSCREEN") ||
        bodyContains(body, "ad_tiny_2018100261563741")
      ) {
        return respond(200, "text/plain; charset=utf-8", CDP_EMPTY_PB, {
          "Result-Status": "1000",
        });
      }
    }

    $done({});
  } catch (err) {
    console.log("[lvcchong_remove_ads] error: " + err);
    $done({});
  }
})();
