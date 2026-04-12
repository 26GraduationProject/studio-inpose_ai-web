
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import { useState } from "react";
import ComponentCard from "../../components/common/ComponentCard";
import PageMeta from "../../components/common/PageMeta";
import Button from "../../components/ui/button/Button";
import Select from "../../components/form/Select";
import Checkbox from "../../components/form/input/Checkbox";

import TableView from "../../components/TableView";
import Input from "../../components/form/input/InputField";

import FilterView from "../../components/FilterView"

import Box1 from "../../components/Box1"

import clsx from "clsx";
import PagerView from "../../components/PagerView";
import Badge from "../../components/ui/badge/Badge";
import Button1 from "../../components/Button1";
import { TabButton } from "../../components/ui/tabs/TabWithUnderline";
import ModalView from "../../components/ModalView";


export default function ({ state, onClick, onChange }) {

  const tabs = [
    { id: "comment", label: "댓글 목록" },
    { id: "report", label: "신고 내역" },
  ] as const;

const commentTableHeader = [
  { title: 'Community Id', key: 'feedCommentId', type: 'text', onClick: false, option: [{}] },
  { title: '작성자', key: 'nickname', type: 'text', onClick: true, option: [] },
  { title: '내용', key: 'content', type: 'text', onClick: false, option: [{}] },
  { title: '좋아요 수', key: 'recommendCount', type: 'text', onClick: false, option: [{}] },
  { title: '작성일시', key: 'createdAt', type: 'text', onClick: false, option: [{}] },
  { title: '상태', key: 'isDelete', type: 'badge', onClick: false, option: [{ color: 'success', title: '게시 중', value: "true" }, { color: 'light', title: '삭제됨', value: "false" }] }
]


const reportTableHeader = [
  { title: 'Report ID', key: 'reportId', type: 'text', onClick: true, option: [{}] },
  { title: '국가', key: 'countryId', type: 'image', onClick: false , option : [{image:'/images/us.png',value:1},{image:'/images/ko.png',value:2}]},
  { title: '신고 일자', key: 'createdAt', type: 'text', onClick: false, option: [{}] },
  { title: '신고자 닉네임', key: 'nickname', type: 'text', onClick: true, option: [{}] },
  { title: '신고자 User Id', key: 'userId', type: 'text', onClick: false, option: [{}] },
  { title: '사유', key: 'reason', type: 'text', onClick: false, option: [{}] },
  { title: '상태', key: 'state', type: 'badge', onClick: false, option: [{ color: 'light', title: '미확인', value: "ready" },{ color: 'warning', title: '확인 중', value: "inProcess" },  { color: 'dark', title: '보류함', value: "hold" }, { color: 'success', title: '조치함', value: "done" }] }
]



  const stateModal = (
    <ModalView
      title={'피드 상태 관리'}
      filterViewData={state.stateModal}
      bottomButton={[{ title: '취소', key: 'cancel', isActive: false }, { title: '확인', key: 'delete', isActive: true }]}
      onClickButton={(key, data) => onClick.onClickStateModal(key, data)}
    >
    </ModalView>
  );


  function ProfileHeader() {

    const accountColor =
      {
        '활동중': "success",
        '정지': "warning",
        '탈퇴': "light",
      }[state.accountState] ?? "dark";


    const membershipColor =
      {
        '올인원 멤버십': "success",
        '나만의 멤버십': "warning",
        '미가입': "light",
      }[state.membershipType] ?? "dark";

    return (
      <div
        className="
          flex flex-col gap-6 rounded-2xl border border-gray-200 bg-white p-6
          dark:border-gray-800 dark:bg-white/5
          xl:flex-row xl:items-center xl:justify-between
        "
      >
        {/* 왼쪽: 아바타 & 기본 정보 */}
        <div className="flex items-center gap-6">
          {/* 아바타 */}
          <img
            src={state.profileImage}
            alt={state.nickname}
            className="size-24 shrink-0 rounded-full object-cover"
          />

          {/* 텍스트 영역 */}
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white/90">
              {state.nickname}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {'User ID : ' + state.userId}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {state.sex + ' | ' + state.type + ' | ' + state.countryId + ' | ' + state.area}
            </p>

            {/* 상태 배지들 */}
            <div className="mt-1 flex flex-wrap items-center gap-2">
              {state.accountState && (
                <Badge color={accountColor}>{state.accountState}</Badge>
              )}
              {state.membershipType && (
                <Badge color={membershipColor}>{state.membershipType}</Badge>
              )}
            </div>
          </div>
        </div>

        {/* 오른쪽: 버튼 2개 */}
        <div className="flex flex-col gap-4 xl:items-end">
          <Button1
            icon="/images/ic_user2.png"
            title="유저 정보로 이동"
            keyId="msg"
            onClick={(k) => onClick.onClickUserInfoButton(k)}
          />

           <Button1
            icon="/images/check-mark-circle.png"
            title="피드 상태 변경"
            keyId="feedState"
            onClick={(k) => onClick.onClickFeedStateButton(k)}
          />

        </div>
      </div>
    );
  }

  const Tabs = (
    <div className="border-b border-gray-200 dark:border-gray-800">
      <nav className="-mb-px flex space-x-2 overflow-x-auto [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-gray-200 dark:[&::-webkit-scrollbar-thumb]:bg-gray-600 dark:[&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:h-1.5">
        {tabs.map((tab) => (
          <TabButton
            key={tab.id}
            id={tab.id}
            label={tab.label}
            isActive={state.activeTab === tab.id}
            onClick={() => onClick.onClickTab(tab.id)}
          />
        ))}
      </nav>
    </div>
  );


  const Comment = (
  
      <TableView
        title={'댓글 목록'}
        button={[]}
        isShowCheck={false}
        header={commentTableHeader}
        dataKey={'communityCommentId'}
        data={state.comment}
        totalCount={state.commentTotalCount}
        page={state.commentPage}
        pageSize={20}
        onClickData={(row,data) => onClick.onClickCommunity(row,data)}
        onClickPage={(p) => onClick.onClickCommunityPage(p)}
      />
    )


    const Report = (
  
      <TableView
        title={'신고 내역'}
        button={[]}
        isShowCheck={false}
        header={reportTableHeader}
        dataKey={'reportId'}
        data={state.report}
        totalCount={state.reportTotalCount}
        page={state.reportPage}
        pageSize={20}
        onClickData={(row,data) => onClick.onClickReport(row,data)}
        onClickPage={(p) => onClick.onClickReportPage(p)}
      />
    )

  return (

    <>

      <div className="space-y-6">

        <ProfileHeader>

        </ProfileHeader>

        <FilterView
          data={state.data}
          onChange={(data) => console.log(JSON.stringify(data))}
          onApply={(data) => onClick.onClickApply(data)}
          isShowApplyButton={false}
        />


        <Box1
          title="추가정보"
          data={state.additionalData}
        >

        </Box1>

        {Tabs}
        {state.activeTab == 'comment' && Comment}
        {state.activeTab == 'report' && Report}



        {state.isShowStateModal && stateModal}



        {state.isShowReportDetailModal && <ModalView
          title={'신고 내용'}
          filterViewData={state.reportDetailModalData}
          bottomButton={[{ title: '취소', key: 'cancel', isActive: false }, { title: '저장하기', key: 'save', isActive: true }]}
          onClickButton={(key, data) => onClick.onClickReportDetailModelButton(key, data)}
          onClick={(key, value) => onClick.onClickReportDetail(key, value)}
        >
        </ModalView>}
        
      </div>

    </>
  );
}
