const SHEET_NAME = "Sheet1";
const DRIVE_UPLOAD_FOLDER_URL = "https://drive.google.com/drive/folders/1XT-w5OcueQxoR9XJz8iq5GTcc1DyyMcc";
const NOTIFY_EMAIL = "clemensound@naver.com";
const SCRIPT_VERSION = "direct-drive-upload-v1-20260425";

function parseRequestData(e) {
  if (e && e.parameter && Object.keys(e.parameter).length > 0) {
    if (e.parameter.payload) {
      const payload = JSON.parse(e.parameter.payload);
      return Object.assign({}, e.parameter, payload);
    }
    return e.parameter;
  }

  if (!e || !e.postData || !e.postData.contents) {
    throw new Error("No data received");
  }

  const raw = e.postData.contents;

  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") return parsed;
  } catch (error) {
    // Fall through to urlencoded parsing below.
  }

  const formData = raw.split("&").reduce(function (data, pair) {
    const parts = pair.split("=");
    if (!parts[0]) return data;

    const key = decodeURIComponent(parts[0].replace(/\+/g, " "));
    const value = decodeURIComponent(parts.slice(1).join("=").replace(/\+/g, " "));
    data[key] = value;
    return data;
  }, {});

  if (formData.payload) {
    const payload = JSON.parse(formData.payload);
    return Object.assign({}, formData, payload);
  }

  return formData;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return jsonResponse({
    result: "ok",
    script_version: SCRIPT_VERSION,
    drive_upload_folder_url: DRIVE_UPLOAD_FOLDER_URL
  });
}

function doPost(e) {
  try {
    const data = parseRequestData(e);
    if (data.action === "estimateTrip") return estimateTrip_(data.destination);
    Logger.log(JSON.stringify(data));

    const hasFormData = [
      "name",
      "phone",
      "email",
      "request_type",
      "venue_type",
      "message"
    ].some(function (key) {
      return data[key];
    });

    if (!hasFormData) {
      throw new Error("No form fields parsed");
    }

    const sheet = SpreadsheetApp
      .getActiveSpreadsheet()
      .getSheetByName(SHEET_NAME);

    if (!sheet) {
      throw new Error("Sheet not found: " + SHEET_NAME);
    }

    data.attachment_name = DRIVE_UPLOAD_FOLDER_URL;

    sheet.appendRow([
      data.created_at ? new Date(data.created_at) : new Date(),
      data.name || "",
      data.phone || "",
      data.email || "",
      data.request_type || "",
      data.event_date || "",
      data.venue_type || "",
      data.audience_count || "",
      data.address || "",
      data.address_detail || "",
      data.mic_count || "",
      data.has_system || "",
      data.needs || "",
      data.message || "",
      data.attachment_name
    ]);

    sheet.sort(1, false);

    MailApp.sendEmail({
      to: NOTIFY_EMAIL,
      subject: "새 문의 접수 - " + (data.name || "이름 없음"),
      body:
        "새 문의가 접수되었습니다.\n\n" +
        "이름: " + (data.name || "") + "\n" +
        "연락처: " + (data.phone || "") + "\n" +
        "이메일: " + (data.email || "") + "\n" +
        "문의 유형: " + (data.request_type || "") + "\n" +
        "행사/방문 희망일: " + (data.event_date || "") + "\n" +
        "주소: " + (data.address || "") + "\n\n" +
        "내용:\n" + (data.message || "") + "\n\n" +
        "고객 직접 업로드 폴더: " + DRIVE_UPLOAD_FOLDER_URL
    });

    return jsonResponse({
      result: "success",
      script_version: SCRIPT_VERSION,
      attachment_name: data.attachment_name
    });
  } catch (error) {
    console.error(error);

    return jsonResponse({
      result: "error",
      script_version: SCRIPT_VERSION,
      error: error.message
    });
  }
}

// Apps Script 프로젝트 설정 > 스크립트 속성에 KAKAO_REST_API_KEY 등록.
// 기존 문의용 웹 앱을 새 버전으로 업데이트하세요. 키는 브라우저에 전달하지 않습니다.
function estimateTrip_(destination) {
  try {
    const key = PropertiesService.getScriptProperties().getProperty("KAKAO_REST_API_KEY");
    if (!key || typeof destination !== "string" || !destination.trim() || destination.length > 120)
      return jsonResponse({ result: "unavailable" });
    const origin = "서울특별시 금천구 독산로22길 35-14";
    const request = url => ({ url, headers: { Authorization: "KakaoAK " + key }, muteHttpExceptions: true });
    function getPair(urls) {
      return UrlFetchApp.fetchAll(urls.map(request)).map(response => {
        if (response.getResponseCode() !== 200) throw Error("Route request failed");
        return JSON.parse(response.getContentText());
      });
    }
    const points = getPair([origin, destination.trim()].map(address =>
      "https://dapi.kakao.com/v2/local/search/address.json?analyze_type=exact&query=" + encodeURIComponent(address)
    )).map(result => {
      if (result.documents.length !== 1) throw Error("Ambiguous address");
      const point = result.documents[0];
      if (!point.x || !point.y) throw Error("No coordinates");
      return point.x + "," + point.y;
    });
    if (points[0] === points[1]) return jsonResponse({ result:"route", outbound:0, inbound:0 });
    const distances = getPair(points.map((from, i) =>
      "https://apis-navi.kakaomobility.com/v1/directions?origin=" + from +
      "&destination=" + points[1-i] + "&priority=RECOMMEND&summary=true"
    )).map(result => {
      const route = result.routes[0];
      if (route.result_code !== 0 || !(route.summary.distance > 0)) throw Error("No route");
      return route.summary.distance;
    });
    return jsonResponse({ result:"route", outbound:distances[0], inbound:distances[1] });
  } catch (error) {
    return jsonResponse({ result:"unavailable" });
  }
}
