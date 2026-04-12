import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "../AuthPages/AuthPageLayout";
import SignInForm from "../../components/auth/SignInForm";

import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeftIcon, EyeCloseIcon, EyeIcon } from "../../icons";
import Label from "../../components/form/Label";
import Input from "../../components/form/input/InputField";
import Checkbox from "../form/input/Checkbox";
import Button from "../../components/ui/button/Button";


export default function Login({ state, onClick, onChange }) {
  // ────────────────────────────────────────────
  // 추가: submit 막기 + 로그인 실행
  const handleSubmit = (e) => {
    e.preventDefault();               // ① 새로고침 방지
    onClick?.onClickSignIn?.();       // ② 기존 로그인 로직 호출
  };
  // ────────────────────────────────────────────

  return (
    <>
      <AuthLayout>
        <div className="flex flex-col flex-1">
          <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
            <div>
              <div className="mb-5 sm:mb-8">
                <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
                  Sign In
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Enter your id and password to sign in!
                </p>
              </div>

              {/* onSubmit 붙이기 */}
              <form onSubmit={handleSubmit}>
                <div className="space-y-6">
                  <div>
                    <Label>
                      Id <span className="text-error-500">*</span>{" "}
                    </Label>
                    <Input
                      placeholder="Enter your Id"
                      onChange={(e) => onChange.onChangeId(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label>
                      Password <span className="text-error-500">*</span>{" "}
                    </Label>
                    <div className="relative">
                      <Input
                        type="password"
                        placeholder="Enter your password"
                        onChange={(e) =>
                          onChange.onChangePassword(e.target.value)
                        }
                      />
                    </div>
                  </div>

                  <div>
                    {/* type="submit"이면 엔터/클릭 모두 위 handleSubmit 실행 */}
                    <Button className="w-full" size="sm" type="submit">
                      Sign in
                    </Button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </AuthLayout>
    </>
  );
}