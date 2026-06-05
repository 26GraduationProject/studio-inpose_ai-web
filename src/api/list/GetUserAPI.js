import { toast } from "react-toastify";
import { call, baseAddress } from "../apiUtils";

export default async function (page = 0, searchType = "userId", searchWord = "") {
  const method = "GET";
  const req = { page, searchType, searchWord };
  const route = "/user";
  const token = localStorage.getItem("token");

  const res = await call(method, baseAddress + route, req, token);
  if (res.status === 200) {
    return { isSuccessful: true, data: res.data };
  }

  toast.error(res.data.message);
  return {
    isSuccessful: false,
    data: res.data?.message ? res.data : { message: "알 수 없는 오류" },
  };
}
