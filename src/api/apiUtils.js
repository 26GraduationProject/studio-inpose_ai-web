// src/api/apiUtils.js


export const baseAddress = import.meta.env.VITE_SERVER_PORT+"/api";

/** 객체 → x-www-form-urlencoded 문자열
 *  - 배열 → key=a&key=b (repeat 방식)
 */
export function createFormBody(data) {
  const params = [];

  Object.entries(data || {}).forEach(([key, value]) => {
    if (value === undefined || value === null) return;

    const encKey = encodeURIComponent(key);
    const encVal = encodeURIComponent(
      Array.isArray(value) ? JSON.stringify(value) : value
    );

    params.push(`${encKey}=${encVal}`);
  });

  return params.join("&"); // 예: type=%5B%22model%22%2C%22photo%22%5D&page=0
}

/** 공통 fetch 래퍼 */
export async function call(method, url, data, token) {
  // baseAddress 없으면 자동 덧붙이기

  console.log(baseAddress);

  let info = url.startsWith("http") ? url : `${baseAddress}${url}`;

  const init = { method };

  // 기본 헤더
  init.headers = {
    "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
    Accept: "application/json",
  };
  if (token) init.headers.Authorization = `Bearer ${token}`;

  // 쿼리/바디 직렬화
  if (data) {
    const bodyStr = createFormBody(data);
    if (method === "GET" || method === "DELETE") {
      info += info.includes("?") ? `&${bodyStr}` : `?${bodyStr}`;
    } else {
      init.body = bodyStr;
    }
  }

  // 공통 반환 객체
  const resData = { data: {}, error: "", status: 0, ok: false };

  try {
    const res = await fetch(info, init);
    resData.status = res.status;

    try {
      resData.data = await res.json();
    } catch {
      resData.error = "empty json";
    }

    resData.ok = true;
  } catch {
    resData.error = "fail to fetch";
  }

  return resData;
}