import { toast } from "react-toastify";
import {call, baseAddress} from "../apiUtils"

export default async function (id,password) {
  
  const method = "POST";
  const req = { id, password};
  const route = "/admin/login";

  const res = await call(method, baseAddress + route, req);
  if (res.status === 200) {
    return { isSuccessful: true, data: res.data };
  }
  else{
    toast.error(res.data.message)
    return { isSuccessful: false, data: res.data?.message ? res.data : { message: "알 수 없는 오류" }};  
  }
  
  

}