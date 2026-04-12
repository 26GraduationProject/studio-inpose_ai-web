import { useEffect, useState } from "react";
import LoginView from "./LoginView";
import PostAdminLogin from "../../api/list/PostAdminLoginAPI"
import GetAdminMeAPI from "../../api/list/GetAdminMeAPI"
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

export default function LoginViewController() {

    const [id, setId] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate(); 

    useEffect(() => {
        (async () => {
            

        })();
    }, []);


    async function onClickSignIn() { 

        var result = await PostAdminLogin(id,password);

        if(result.isSuccessful){
            localStorage.setItem('token',result.data.token);

            var me = await GetAdminMeAPI();
            
            if(me.isSuccessful){
                localStorage.setItem('me',JSON.stringify(me.data));
            }
            

            navigate("/", { replace: true });
        }

    }

    async function onChangeId(id:string) { 
        setId(id);
    }

    async function onChangePassword(password:string) { 
        setPassword(password);
    }


    return <LoginView
        state={{

        }}

        onClick={{
           'onClickSignIn' : onClickSignIn
        }}

        onChange={{
        'onChangePassword' : onChangePassword,
        'onChangeId' : onChangeId
        }}
    />;
}
