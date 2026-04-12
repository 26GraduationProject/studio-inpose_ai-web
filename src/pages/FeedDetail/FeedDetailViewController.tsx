import { useEffect, useState } from "react";
import GetUserAPI from "../../api/list/GetUserAPI";
import FeedDetailView from "./FeedDetailView";
import { useNavigate, useParams } from "react-router-dom";
import GetFeedDetailAPI from "../../api/list/GetFeedDetailAPI";
import GetUserDetailAPI from "../../api/list/GetUserDetailAPI";
import GetReportAPI from "../../api/list/GetReportAPI";
import GetFeedCommentAPI from "../../api/list/GetFeedCommentAPI";
import PutFeedStateAPI from "../../api/list/PutFeedStateAPI";
import ThumbnailManager from "../../utils/ThumbnailManager"
import PutReportAPI from '../../api/list/PutReportAPI'
import GetReportDetailAPI from '../../api/list/GetReportDetailAPI'

import { toast } from "react-toastify";


export default function FeedDetailViewController() {

    const navigate = useNavigate();

    const { feedId } = useParams<{ feedId: string }>();

    const [isShowStateModal, setIsShowStateModal] = useState(false);
    const [stateModal, setStateModal] = useState([
        { title: "삭제여부", type: "radio", key: 'state', selectedIndex: [0], option: [{ title: "활성", value: "false" }, { title: "삭제", value: "true" }] }
    ]);

    const [accountState, setAccountState] = useState();
    const [membershipType, setMembershipType] = useState();
    const [profileImage, setProfileImage] = useState();
    const [nickname, setNickname] = useState();
    const [userId, setUserId] = useState();
    const [sex, setSex] = useState();
    const [type, setType] = useState();
    const [countryId, setCountryId] = useState();
    const [area, setArea] = useState();
    const [activeTab, setActiveTab] = useState('comment');
    const [additionalData, setAdditionalData] = useState([]);

    const [commentData, setCommentData] = useState({})
    const [comment, setComment] = useState([])
    const [commentTotalCount, setCommentTotalCount] = useState(0);
    const [commentPage, setCommentPage] = useState(0);


    const [report, setReport] = useState([])
    const [reportTotalCount, setReportTotalCount] = useState(0);
    const [reportPage, setReportPage] = useState(0);
    const [reportData, setReportData] = useState({})
    const [data, setData] = useState([
        { title: 'Feed Id', type: "text", key: 'feedId', value: '', onClick: false },
        { title: '작성일시', type: "text", key: 'createdAt', value: '', onClick: false },
        { title: "이미지", type: "image", key: 'image', rows: 4, option: [] },
        { title: '내용', type: "text", key: 'content', value: '', onClick: false }
    ])


    const [isShowReportDetailModal, setIsShowReportDetailModal] = useState(false);

    const [reportDetailModalData, setReportDetailModalData] = useState([
        { title: "신고 ID", type: "text", key: 'reportId', value: "", onClick: false },
        { title: "신고 대상 닉네임", type: "text", key: 'targetNickname', value: "", onClick: true },
        { title: "신고 내용", type: "text", key: 'reason', value: "" },
        { title: "신고 일시", type: "text", key: 'createdAt', value: "" },
        { title: "신고자 닉네임", type: "text", key: 'nickname', value: "", onClick: true },
        { title: "컨텐츠 유형", type: "text", key: 'type', value: "" },
        { title: "원문 보러 가기", type: "text", key: 'targetId', value: "↗", onClick: true },
        { title: "처리 상태", type: "radio", key: 'state', selectedIndex: [0], option: [{ title: "미확인", value: "ready" }, { title: "조치함", value: "done" }, { title: "보류함", value: "hold" }, { title: "확인 중", value: "inProcess" }] },
        { title: "메모", type: "textarea", key: 'memo', value: "", lines: 5 },
    ]);




    useEffect(() => {
        (async () => {


            if (!feedId) {
                return;
            }
            var result = await GetFeedDetailAPI(feedId);

            if (result.isSuccessful) {
                setDataModel(result.data);
            }

            setCommentDataModel();


        })();
    }, []);


    async function setCommentDataModel() {

        var result = await GetFeedCommentAPI(feedId);

        if (result.isSuccessful) {


            var d = [];
            for (var i = 0; i < result.data.length; i++) {


                if (result.data[i].parentId == -1) {
                    d.push({
                        feedCommentId: result.data[i].feedCommentId,
                        content: result.data[i].content,
                        nickname: result.data[i].nickname,
                        createdAt: result.data[i].createdAt,
                        recommendCount: result.data[i].recommendCount,
                        isDelete: result.data[i].isDelete,
                        userId: result.data[i].userId
                    })


                    //대댓글 넣기
                    for (var j = 0; j < result.data.length; j++) {
                        if (result.data[j].parentId != -1 && result.data[i].feedCommentId == result.data[j].parentId) {
                            d.push({
                                feedCommentId: result.data[j].feedCommentId,
                                content: '↳' + result.data[j].content,
                                nickname: result.data[j].nickname,
                                createdAt: result.data[j].createdAt,
                                recommendCount: result.data[j].recommendCount,
                                isDelete: result.data[j].isDelete,
                                userId: result.data[j].userId
                            })
                        }
                    }
                }
            }

            var dd = [...d];

            const start = 0;
            const slice = dd.slice(start, start + 20);
            setCommentPage(0);
            setComment(slice);
            setCommentTotalCount(d.length)
            setCommentData(d);
        }

    }

    async function onClickTab(tab) {

        setActiveTab(tab);
        switch (tab) {

            case 'comment':



                break;

            case 'report':


                var result = await GetReportAPI(feedId, -1, "all", "feed", "", "", -1, "", "", 0);

                if (result.isSuccessful) {
                    setReport(result.data.list);
                    setReportTotalCount(result.data.totalCount);
                    setReportPage(0);
                }

                break;
        }

    }


    function setDataModel(data) {

        setUserId(data.userId);

        var ac = 'normal';
        switch (data.accountState) {
            case 'normal':
                ac = '활동중'
                break;

            case 'pause':
                ac = '정지'
                break;

            case 'delete':
                ac = '탈퇴'
                break;
        }


        setAccountState(ac)


        var mt = '';

        switch (data.membershipType) {
            case 'none':
                mt = '미가입'
                break;
            case 'custom':
                mt = '나만의 멤버십'
                break;
            case 'all':
                mt = '올인원 멤버십'
                break;
        }

        setMembershipType(mt);

        var s = '미등록'

        switch (data.sex) {
            case 'male':
                s = '남성'
                break;

            case 'female':
                s = '여성'
                break;

            case 'noneBinary':
                s = '알수없음'
                break;
        }


        var type = '';
        if (data.type == 'model') {
            type = '모델'
        }
        else if (data.type == 'photo') {
            type = '포토'
        }
        else if (data.type == 'beauty') {
            type = '뷰티'
        }
        else if (data.type == 'company') {
            type = '기업'
        }
        else if (data.type == 'normal') {
            type = '미등록'
        }

        var area = '';

        for (var i = 0; i < data.area.length; i++) {
            area += data.area[i].name + ','
        }


        if (area) {
            area = area.substring(0, area.length - 1)
        }
        else {
            area = '미등록'
        }

        setProfileImage(data.profileImage[0] ? data.profileImage[0] : '/images/ic_profile_empty.png')
        setNickname(data.nickname)
        setSex(s)
        setType(type)
        setCountryId(data.countryId == 1 ? '미국' : '한국')
        setArea(area)

        var image = []


        for (var i = 0; i < data.image.length; i++) {
            image.push({
                value: data.image[i],
                isDownload: data.isConsentUse + "" == "true" && data.isDelete + "" == "false",
                isDelete: data.isDelete,
                name: data.nickname + "_" + data.feedId + "_" + i + '.png'
            })
        }

        setData([
            { title: '상태', type: "text", key: 'isDelete', value: data.isDelete + "" == "true" ? "삭제됨" : "활성", onClick: false },

            { title: 'Feed Id', type: "text", key: 'feedId', value: data.feedId, onClick: false },
            { title: '작성일시', type: "text", key: 'createdAt', value: data.createdAt, onClick: false },
            { title: "이미지", type: "image", key: 'image', rows: 4, option: image },
            { title: '내용', type: "text", key: 'content', value: data.content, onClick: false }
        ])


        var wt = '미등록';
        switch (data.workType) {
            case 'personal':
                wt = '개인작업'
                break;
            case 'free':
                wt = '포트폴리오'
                break;
            case 'pay':
                wt = '상업'
                break;

        }

        var ct = '미등록';

        if (data.category.length != 0) {
            ct = '';
            for (var i = 0; i < data.category.length; i++) {
                ct += data.category[i].name + ','
            }

            ct = ct.substring(0, ct.length - 1);
        }



        setAdditionalData([
            [{ title: '성인 컨텐츠 여부', value: data.isAdult + "" == "true" ? '성인 콘텐츠' : '일반 콘텐츠' }, { title: '좋아요 수', value: data.recommendCount }, { title: '신고 수', value: data.reportedCount }],
            [{ title: '사용 동의 여부', value: data.isConsentUse + "" == "true" ? "동의" : "미동의" }, { title: '댓글 수', value: data.commentCount }, { title: '작업 유형', value: wt }],
            [{ title: '카테고리', value: ct }, { title: '장소 정보', value: data.address ? data.address : '미등록' }]
        ])

    }


    async function onClickCommunityPage(page) {

        var d = [...commentData]
        const start = page * 20;
        const slice = d.slice(start, start + 20);
        setComment(slice);
        setCommentPage(page);
    }

    async function onClickCommunity(key, data) {
        if (key == 'nickname')
            window.open(`/user/detail/${data.userId}`, '_blank', 'noopener,noreferrer');
    }

    async function onClickReport(key, data) {
        if (key == 'reportId') {

            var result = await GetReportDetailAPI(data.reportId);

            if (result.isSuccessful) {

                setReportData(result.data);
                var data = [...reportDetailModalData]
                data[0].value = result.data.reportId;

                data[1].value = result.data.targetNickname;
                data[2].value = result.data.reason;
                data[3].value = result.data.createdAt;
                data[4].value = result.data.nickname;
                data[5].value = result.data.type;


                switch (result.data.state) {
                    case 'ready':
                        data[7].selectedIndex = [0];
                        break;
                    case 'done':
                        data[7].selectedIndex = [1];

                        break;

                    case 'hold':
                        data[7].selectedIndex = [2];

                        break;

                    case 'inProcess':
                        data[7].selectedIndex = [3];

                        break;

                }

                data[8].value = result.data.memo;


                setReportDetailModalData(data)
                setIsShowReportDetailModal(true);

            }



        }
        else if (key == 'nickname') {
            window.open(`/user/detail/${data.userId}`, '_blank', 'noopener,noreferrer');
        }
    }


    async function onClickReportPage(page) {

        var result = await GetReportAPI(feedId, -1, "all", "feed", "", "", -1, "", "", page);

        if (result.isSuccessful) {
            setReport(result.data.list);
            setReportTotalCount(result.data.totalCount);
            setReportPage(page);
        }

    }



    async function onClickUserInfoButton() {
        window.open(`/user/detail/${userId}`, '_blank', 'noopener,noreferrer');
    }


    async function onClickFeedStateButton() {
        setIsShowStateModal(true);
    }


    async function onClickStateModal(key, data) {

        if (key == 'cancel') {
            setIsShowStateModal(false)
        }
        else if (key == 'delete') {


            var result = await PutFeedStateAPI(feedId, data.state);
            if (result.isSuccessful) {
                toast.info('변경되었습니다.')
                setIsShowStateModal(false)

                var result = await GetFeedDetailAPI(feedId);

                if (result.isSuccessful) {
                    setDataModel(result.data);
                }

                setCommentDataModel();

            }

        }
    }

    async function onClickReportDetailModelButton(key, d) {

        if (key == 'cancel') {
            setIsShowReportDetailModal(false)
        }
        else if (key == 'save') {
            var result = await PutReportAPI([d.reportId], d.state, d.memo)

            if (result.isSuccessful) {

                //리스트 데이터 state 변경
                for (var i = 0; i < report.length; i++) {
                    if (report[i].reportId == d.reportId) {
                        report[i].state = d.state;
                    }
                }

                toast.info('저장되었습니다.');
                setIsShowReportDetailModal(false)


            }

        }

    }

    async function onClickReportDetail(key, value) {

        if (key == 'targetNickname') {
            window.open(`/user/detail/${reportData.targetUserId}`, '_blank', 'noopener,noreferrer');
        }
        else if (key == 'nickname') {
            window.open(`/user/detail/${reportData.userId}`, '_blank', 'noopener,noreferrer');
        }
        else if (key == 'targetId') {
            switch (reportData.detailType) {
                case 'communityDetail':
                    window.open(`/community/detail/${reportData.detailTargetId}`, '_blank', 'noopener,noreferrer');
                    break;
                case 'feedDetail':
                    window.open(`/feed/detail/${reportData.detailTargetId}`, '_blank', 'noopener,noreferrer');
                    break;
                case 'userDetail':
                    window.open(`/user/detail/${reportData.detailTargetId}`, '_blank', 'noopener,noreferrer');
                    break;
                case 'recruitDetail':
                    window.open(`/recruit/detail/${reportData.detailTargetId}`, '_blank', 'noopener,noreferrer');
                    break;
                case 'none':
                    toast.info('준비중')
                    break;
            }

        }

    }

    return <FeedDetailView
        state={{
            data: data,
            accountState: accountState,
            membershipType: membershipType,
            profileImage: profileImage,
            nickname: nickname,
            userId: userId,
            sex: sex,
            type: type,
            countryId: countryId,
            area: area,
            additionalData: additionalData,
            activeTab: activeTab,
            comment: comment,
            commentTotalCount: commentTotalCount,
            commentPage: commentPage,
            report: report,
            reportTotalCount: reportTotalCount,
            reportPage: reportPage,
            isShowStateModal: isShowStateModal,
            stateModal: stateModal,
            isShowReportDetailModal: isShowReportDetailModal,
            reportDetailModalData: reportDetailModalData
        }}

        onClick={{
            onClickTab: onClickTab,
            onClickCommunityPage: onClickCommunityPage,
            onClickCommunity: onClickCommunity,
            onClickReport: onClickReport,
            onClickReportPage: onClickReportPage,
            onClickUserInfoButton: onClickUserInfoButton,
            onClickFeedStateButton: onClickFeedStateButton,
            onClickStateModal: onClickStateModal,
            onClickReportDetailModelButton: onClickReportDetailModelButton,
            onClickReportDetail: onClickReportDetail
        }}

        onChange={{
        }}
    />;
}