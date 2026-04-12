import {call, baseAddress} from "../apiUtils"

export default async function (files) {
  
  if (!files || files.length === 0) {
    return { isSuccessful: true, data: [] };
  }

  console.log('call upload : '+files.length)
  const form = new FormData();
  Array.from(files).forEach((f) => form.append("file", f)); // field 명 'file' 유지

  var token = await localStorage.getItem("token");

  const res = await fetch(baseAddress+"/upload", {
    method: "POST",
    body: form,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });

  /* ③ 응답 처리 */
  if (res.ok) {
    const data = await res.json();        // { location: [url, …] }
    return { isSuccessful: true, data };
  }
  const data = await res.json().catch(() => ({}));
  return { isSuccessful: false, data };
}