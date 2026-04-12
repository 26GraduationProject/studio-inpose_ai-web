import React from "react";

import Input from "../components/form/input/InputField";
import Button from "../components/ui/button/Button";
import Badge from "../components/ui/badge/Badge";
import DatePicker from "../components/DatePicker";

import { useEffect, useState, useRef, useLayoutEffect } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

import GetMessageRoomAPI from "../api/list/GetMessageRoomAPI"
import GetMessageDetailAPI from "../api/list/GetMessageDetailAPI"
import PostMessageAPI from "../api/list/PostMessageAPI"
import PostUploadAPI from "../api/list/PostUploadAPI"


export default function MessageModule({ _userId, _targetId, isShowRoom = true }) {

    const [userId, setUserId] = useState(-1);
    const [targetId, setTargetId] = useState(-1);

    const [nickname, setNickname] = useState("");
    const [page, setPage] = useState(0);
    const [canPage, setCanPage] = useState(true)
    const [room, setRoom] = useState([]);
    const [message, setMessage] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [messageInput, setMessageInput] = useState("");

    const containerRef = useRef<HTMLDivElement>(null);
    const bottomRef = useRef<HTMLDivElement>(null);
    const messageInputRef = useRef<HTMLTextAreaElement>(null);

    /* 메시지 갱신 직후 1차(동기) 스크롤 */
    useLayoutEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "auto" });
    }, [message]);

    /* 0 ms 지연으로 이미지 로드 이후 2차 보정 */
    useEffect(() => {
        const id = setTimeout(() => {
            bottomRef.current?.scrollIntoView({ behavior: "auto" });
        }, 0);
        return () => clearTimeout(id);
    }, [message]);

     /* ───────── props → state 동기화 (항상 실행) ───────── */
  useEffect(() => {            // prop _userId 바뀌면 무조건 반영
    setUserId(_userId);
    setTargetId(-1);
  }, [_userId]);

  useEffect(() => {            // prop _targetId 바뀌면 무조건 반영
    setTargetId(_targetId);
  }, [_targetId]);

    /* ───────── 방 목록 로드 ───────── */
  useEffect(() => {
    if (userId === -1) return;
    (async () => {
      const res = await GetMessageRoomAPI(userId, 0, nickname);
      res.isSuccessful && setRoomData(res.data);
    })();
  }, [userId]);

  /* ───────── 타겟 변경 시 메시지 로드 ───────── */
  useEffect(() => {
    if (userId === -1 || targetId === -1) return;
    onClickRoom(targetId);
  }, [targetId, userId]);


    async function onClickRoom(tid: number) {
        const res = await GetMessageDetailAPI(userId, tid, 0);
        if (!res.isSuccessful) return;

        /* … 자료 변환 로직은 그대로 … */
        const list = res.data.map((m: any) => {
            const date = new Date(new Date(m.createdAt).getTime() + 9 * 3600_000);
            m.createdAt =
                date.getFullYear().toString().slice(2) +
                "." +
                (date.getMonth() + 1) +
                "." +
                date.getDate() +
                "\n" +
                date.getHours() +
                ":" +
                date.getMinutes() +
                ":" +
                date.getSeconds();
            m.isCheck = m.isCheck+""=="true" ? "읽음" : "읽지않음";
            return m;
        });

        /* 읽음 표시 */
        setRoom((prev) =>
            prev.map((r) => (r.targetId === tid ? { ...r, isCheck: "true" } : r)),
        );
        setMessage(list);
        setTargetId(tid);          // 내부 전환
    }

    async function onChangeMessgaeInput(message: string) {
        setMessageInput(message);
    }

    async function onClickSendImage() {

        if (!(userId == 62 || userId == 96945) || targetId == -1) {
            return;
        }

        const picker = document.createElement("input");
        picker.type = "file";
        picker.accept = "image/*";
        picker.multiple = false;     // 다중 선택하려면

        picker.onchange = async (e) => {
            const files = (e.target as HTMLInputElement).files;
            if (!files?.length) return;

            const data = await PostUploadAPI(files);

            if (data.isSuccessful) {
                var image = data.data.location[0];

                var result = await PostMessageAPI(targetId, '', image);
                if (result.isSuccessful) {
                    onClickRoom(targetId);
                    setMessageInput("")
                }
            }
        };

        picker.click();
    }


    async function onChangeNickname(nickname) {
        setNickname(nickname);
    }

    async function onClickSearch() {
        var result = await GetMessageRoomAPI(userId, 0, nickname);

        if (result.isSuccessful) {
            setRoomData(result.data)
            setPage(0)
            setCanPage(true)
        }
    }


    async function onClickSend() {

        if (!(userId == 62 || userId == 96945) || targetId == -1) {
            return;
        }

        if (!messageInput) {
            toast.info('메시지를 입력해주세요')
            return;
        }

        var result = await PostMessageAPI(targetId, messageInput, '');
        if (result.isSuccessful) {
            onClickRoom(targetId);
            setMessageInput("")
        }

    }


    function setRoomData(data) {

        for (var i = 0; i < data.length; i++) {
            data[i].profileImage = data[i].profileImage.length == 0 ? './images/ic_profile.png' : data[i].profileImage[0]
            var date = new Date(data[i].createdAt);
            date = new Date(date.getTime() + 9 * 60 * 60 * 1000);;
            data[i].createdAt = date.getFullYear().toString().substring(2, 4) + '.' + (date.getMonth() + 1) + '.' + date.getDate() + '\n' + date.getHours() + ':' + date.getMinutes() + ':' + date.getSeconds()
        }

        setRoom(data);

    }

    function addRoomData(data) {

        for (var i = 0; i < data.length; i++) {
            data[i].profileImage = data[i].profileImage.length == 0 ? './images/ic_profile.png' : data[i].profileImage[0]
            // data[i].content = data[i].content.length > 20 ? data[i].content.slice(0,20) : data[i].content

            var date = new Date(data[i].createdAt);
            date = new Date(date.getTime() + 9 * 60 * 60 * 1000);;

            data[i].createdAt = date.getFullYear().toString().substring(2, 4) + '.' + (date.getMonth() + 1) + '.' + date.getDate() + '\n' + date.getHours() + ':' + date.getMinutes() + ':' + date.getSeconds()

            room.push(data[i]);
        }


        setRoom(room);

    }

    async function onScrollRoom(e) {
        if (!canPage) return;
        const el = e.currentTarget;
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 20) {

            if (!isLoading) {
                setIsLoading(true);
                toast.info('데이터 로드중')
                var result = await GetMessageRoomAPI(userId, page + 1, nickname);
                if (result.isSuccessful) {
                    if (result.data.length == 0) {
                        setCanPage(false);
                        toast.info('모든 데이터를 불러왔습니다.')
                    }
                    else {
                        addRoomData(result.data)
                        setPage(page + 1)
                    }

                }

                setIsLoading(false);
            }

        }
    }

    async function onClickProfileImage(userId) {
        window.open(`/user/detail/${userId}`, '_blank', 'noopener,noreferrer');
    }

    return (
        <div className="flex flex-1 gap-6 overflow-hidden">
            <div className="flex h-full w-full flex-col gap-6 xl:flex-row xl:gap-5">
                {/* ─────────── Sidebar ─────────── */}
                {userId !== -1 && isShowRoom && (
                    <div className="flex flex-col rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] xl:w-1/4">
                        {/* 검색 바 */}
                        <div className="border-b border-gray-200 p-4 dark:border-gray-700">
                            <div className="flex w-full gap-2">
                                <div className="min-w-0 flex-1">
                                    <Input
                                        placeholder="닉네임"
                                        value={nickname}
                                        onChange={(e) => onChangeNickname(e.target.value)}
                                        className="h-10"
                                    />
                                </div>

                                <Button
                                    variant="primary"
                                    className="flex h-10 min-w-[88px] flex-shrink-0 items-center justify-center"
                                    onClick={onClickSearch}
                                >
                                    검색
                                </Button>
                            </div>
                        </div>

                        {/* 대화 목록 */}
                        <div className="flex max-h-full flex-col overflow-auto px-4 pt-3 sm:px-5">
                            <div className="custom-scrollbar max-h-full space-y-1 overflow-auto" onScroll={(e) => onScrollRoom(e)}>
                                {room.map((u: any) => (
                                    <div
                                        onClick={() => onClickRoom(u.targetId)}
                                        key={u.targetId}
                                        className={`flex cursor-pointer items-center gap-3 rounded-lg p-3 hover:bg-gray-100 dark:hover:bg-white/[0.03] ${targetId === u.targetId ? "bg-blue-100" : ""}`}
                                    >
                                        {/* 아바타 */}
                                        <div className="relative h-12 w-full max-w-[48px] rounded-full">
                                            <img src={u.profileImage} alt="profile" className="h-full w-full rounded-full object-cover object-center" />
                                        </div>

                                        {/* 본문 + 날짜 */}
                                        <div className="w-full">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <h5 className="text-sm font-medium text-gray-800 dark:text-white/90">
                                                        {u.nickname}
                                                        {u.senderId != userId && String(u.isCheck) === "false" && (
                                                            <span className="ml-1 font-bold text-red-500">N</span>
                                                        )}
                                                    </h5>

                                                    <p className="mt-0.5 line-clamp-2 break-all text-theme-xs text-gray-500 dark:text-gray-400">
                                                        {u.content}
                                                    </p>
                                                </div>
                                                <span className="self-center whitespace-pre text-theme-xs text-gray-400">
                                                    {u.createdAt}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* ─────────── Chat Area ─────────── */}
                {userId != -1 && targetId != -1 && (
                    <div className={`flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] ${isShowRoom ? 'xl:w-3/4' : 'xl:w-4/4'} `}>
                        {/* 메시지 목록 */}
                        <div className="custom-scrollbar max-h-full flex-1 space-y-6 overflow-auto p-5 xl:space-y-8 xl:p-6" ref={containerRef}>
                            {message.map((chat: any) => {
                                const isMe = userId == chat.userId;
                                return (
                                    <div key={chat.messageId} className={`flex items-start gap-2 ${isMe ? "flex-row-reverse" : ""}`}>
                                        <img src={chat.profileImage[0]} alt={chat.nickname} className="h-10 w-10 flex-shrink-0 rounded-full object-cover cursor-pointer" onClick={()=>onClickProfileImage(chat.userId)} />
                                        <div className={`flex flex-col ${isMe ? "items-end text-right" : "items-start"}`}>
                                            <span className="text-xs font-semibold text-gray-700 dark:text-white/90">{chat.nickname}</span>

                                            {chat.image ? (
                                                <div className="mt-1 max-w-[270px] overflow-hidden rounded-lg">
                                                    <img src={chat.image} alt="chat" className="object-cover" onLoad={() => bottomRef.current?.scrollIntoView({ behavior: "auto" })} />
                                                </div>
                                            ) : (
                                                <div className={`mt-1 max-w-[70%] break-words rounded-lg px-3 py-2 ${isMe ? "rounded-tr-sm bg-brand-500 text-white dark:bg-brand-500" : "rounded-tl-sm bg-gray-100 text-gray-800 dark:bg-white/5 dark:text-white/90"}`}>
                                                    <p className="whitespace-pre-line break-words text-sm">{chat.content}</p>
                                                </div>
                                            )}

                                            <p className="mt-1 text-theme-sm text-gray-500 dark:text-gray-400">
                                                {chat.createdAt}, {chat.isCheck}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={bottomRef} />
                        </div>

                        {/* 입력창 */}
                        {(userId == 62 || userId == 96945) && (
                            <div className="sticky bottom-0 border-t border-gray-200 p-3 dark:border-gray-800">
                                <form className="flex items-center justify-between" onSubmit={(e) => e.preventDefault()}>
                                    <div className="relative w-full">
                                        <button
                                            onClick={onClickSendImage}
                                            className="absolute left-1 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white/90 sm:left-3"
                                            type="button"
                                        >
                                            {/* 이미지 아이콘 SVG */}
                                            <svg
                                                className="fill-current"
                                                width="24"
                                                height="24"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <path
                                                    fillRule="evenodd"
                                                    clipRule="evenodd"
                                                    d="M12.9522 14.4422C12.9522 14.452 12.9524 14.4618 12.9527 14.4714V16.1442C12.9527 16.6699 12.5265 17.0961 12.0008 17.0961C11.475 17.0961 11.0488 16.6699 11.0488 16.1442V6.15388C11.0488 5.73966 10.7131 5.40388 10.2988 5.40388C9.88463 5.40388 9.54885 5.73966 9.54885 6.15388V16.1442C9.54885 17.4984 10.6466 18.5961 12.0008 18.5961C13.355 18.5961 14.4527 17.4983 14.4527 16.1442V6.15388C14.4527 6.14308 14.4525 6.13235 14.452 6.12166C14.4347 3.84237 12.5817 2 10.2983 2C8.00416 2 6.14441 3.85976 6.14441 6.15388V14.4422C6.14441 14.4492 6.1445 14.4561 6.14469 14.463V16.1442C6.14469 19.3783 8.76643 22 12.0005 22C15.2346 22 17.8563 19.3783 17.8563 16.1442V9.55775C17.8563 9.14354 17.5205 8.80775 17.1063 8.80775C16.6921 8.80775 16.3563 9.14354 16.3563 9.55775V16.1442C16.3563 18.5498 14.4062 20.5 12.0005 20.5C9.59485 20.5 7.64469 18.5498 7.64469 16.1442V9.55775C7.64469 9.55083 7.6446 9.54393 7.64441 9.53706L7.64441 6.15388C7.64441 4.68818 8.83259 3.5 10.2983 3.5C11.764 3.5 12.9522 4.68818 12.9522 6.15388L12.9522 14.4422Z"
                                                    fill=""
                                                />
                                            </svg>
                                        </button>

                                        <textarea
                                            ref={messageInputRef}
                                            rows={Math.max(1, messageInput.split("\n").length)}
                                            value={messageInput}
                                            onChange={(e) => onChangeMessgaeInput(e.target.value)}
                                            placeholder="Type a message"
                                            className="w-full resize-none bg-transparent border-none outline-hidden text-sm text-gray-800 pl-12 pr-5 placeholder:text-gray-400 focus:border-0 focus:ring-0 dark:text-white/90"
                                        />
                                    </div>

                                    <button
                                        type="button"
                                        onClick={onClickSend}
                                        className="ml-3 flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white hover:bg-brand-600 xl:ml-5"
                                    >
                                        {/* 전송 아이콘 */}
                                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path
                                                fillRule="evenodd"
                                                clipRule="evenodd"
                                                d="M4.98481 2.44399C3.11333 1.57147 1.15325 3.46979 1.96543 5.36824L3.82086 9.70527C3.90146 9.89367 3.90146 10.1069 3.82086 10.2953L1.96543 14.6323C1.15326 16.5307 3.11332 18.4291 4.98481 17.5565L16.8184 12.0395C18.5508 11.2319 18.5508 8.76865 16.8184 7.961L4.98481 2.44399ZM3.34453 4.77824C3.0738 4.14543 3.72716 3.51266 4.35099 3.80349L16.1846 9.32051C16.762 9.58973 16.762 10.4108 16.1846 10.68L4.35098 16.197C3.72716 16.4879 3.0738 15.8551 3.34453 15.2223L5.19996 10.8853C5.21944 10.8397 5.23735 10.7937 5.2537 10.7473L9.11784 10.7473C9.53206 10.7473 9.86784 10.4115 9.86784 9.99726C9.86784 9.58304 9.53206 9.24726 9.11784 9.24726L5.25157 9.24726C5.2358 9.20287 5.2186 9.15885 5.19996 9.11528L3.34453 4.77824Z"
                                                fill="white"
                                            />
                                        </svg>
                                    </button>
                                </form>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
