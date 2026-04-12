import { toast } from "react-toastify";
import {call, baseAddress} from "../apiUtils"

export default async function () {
  
  const method = "GET";
  const req = {};
  const route = "/admin/me";
  var token = localStorage.getItem("token");


  const res = await call(method, baseAddress + route, req, token);
  if (res.status === 200) {
    return { isSuccessful: true, data: res.data };
  }
  else{
    toast.error(res.data.message)
    return { isSuccessful: false, data: res.data?.message ? res.data : { message: "알 수 없는 오류" }};  
  }
  
  

}